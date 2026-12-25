import { AIMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatOpenAI } from '@langchain/openai';
import { Router } from 'express';
import { readSession } from '../auth.ts';
import { config } from '../config.ts';
import { handle, HttpError, rateLimit } from '../http.ts';
import { publicData } from '../repository.ts';

const VIEW_CONTEXT = {
  main: 'المستخدم يتصفح الصفحة العامة (الأمنيات العاجلة، كل الأمنيات، لوحة الشكر، وقسم عن المنصة).',
  donor: 'المستخدم بصدد تحقيق أمنية طفل (التحقق من البريد بالكود، ثم تحويل بنكي أو توصيل عيني للجمعية).',
  admin: 'المشرف يتصفح بوابة الإدارة (الأمنيات، الإحصائيات، رسومات الشكر، حسابات التحويل، وسجل التحويلات).',
};

const model = config.openaiApiKey
  ? new ChatOpenAI({ apiKey: config.openaiApiKey, model: config.openaiModel, timeout: 30_000, maxRetries: 1 })
  : null;

export const chatRouter = Router();

chatRouter.post(
  '/',
  rateLimit(20, 10 * 60 * 1000),
  handle(async (req, res) => {
    if (!model) throw new HttpError(503, 'المساعد الذكي غير مفعّل حالياً.');

    const history = (Array.isArray(req.body.messages) ? req.body.messages : [])
      .slice(-8)
      .filter((m: any) => typeof m?.content === 'string' && m.content.trim())
      .map((m: any) => ({ role: m.role, content: m.content.trim().slice(0, 1000) }));
    if (history.at(-1)?.role !== 'user') throw new HttpError(400, 'يرجى كتابة رسالة صالحة.');

    const view =
      req.body.activeView === 'admin' && readSession(req, 'admin')
        ? 'admin'
        : req.body.activeView === 'donor'
          ? 'donor'
          : 'main';
    const { wishes, stats } = await publicData();
    const urgent = wishes.filter((w) => w.isUrgent && w.status !== 'fulfilled');

    const system = `أنت المساعد الذكي لمنصة "wishes" الخيرية لتحقيق أمنيات الأيتام.
تحدث دائماً بالعربية بأسلوب دافئ وموثوق وموجز.
${VIEW_CONTEXT[view]}
بيانات المنصة: إجمالي الأمنيات ${wishes.length}، العاجلة المفتوحة ${urgent.length} (${urgent.map((w) => w.title).join('، ')})، المحققة ${wishes.filter((w) => w.status === 'fulfilled').length}، التبرعات المالية المؤكدة ${stats.totalFinancialDonations} ر.س، الأغراض العينية ${stats.donatedItemsCount}، عدد الأطفال ${stats.orphansCount}.
لا تخترع أرقاماً غير موجودة أعلاه. المساهمات تُحتسب بعد تأكيد الإدارة استلامها.`;

    try {
      const response = await model.invoke([
        new SystemMessage(system),
        ...history.map((m: { role: string; content: string }) =>
          m.role === 'user' ? new HumanMessage(m.content) : new AIMessage(m.content)
        ),
      ]);
      const reply = response.text.trim();
      if (!reply) throw new Error('Empty model response');
      res.json({ reply });
    } catch (error) {
      console.error('Chat request failed:', error);
      throw new HttpError(502, 'تعذر الاتصال بالمساعد الذكي حالياً، يرجى المحاولة بعد قليل.');
    }
  })
);
