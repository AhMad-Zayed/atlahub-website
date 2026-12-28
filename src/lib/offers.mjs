// Same USD starting rates as the public pricing page.
export const offers = {
  'software-development': [
    'مشاريع البرمجيات تبدأ من 800 دولار. أخبرنا عن نشاطك وما الذي يجب أن يفعله الزائر على موقعك لنحدد الصفحات والتكلفة.',
    'Projects start at $800. Tell us what you sell and what visitors should do on your site. We’ll scope the pages, features and cost.',
    'أريد عرض سعر لموقع أو تطبيق', 'I’d like a website or app quote'],
  'digital-marketing-creative': [
    'تبدأ الباقات من 500 دولار شهرياً. أرسل رابط صفحتك والمنطقة التي تخدمها لنقترح محتوى وحملة تناسب هدفك.',
    'Plans start at $500 a month. Share your business page and service area so we can suggest content and a campaign for your audience.',
    'أريد خطة تسويق لنشاطي', 'I’d like a marketing plan for my business'],
  'student-services-travel': [
    'ملفات التقديم تبدأ من 100 دولار. اذكر الوجهة وموعد الدراسة أو السفر لنحدد الخطوات والرسوم. أسعار التذاكر حسب التوفر.',
    'Application packages start at $100. Tell us the destination and dates for a checklist and fee estimate. Flight prices depend on availability.',
    'أريد معرفة خطوات التقديم أو السفر', 'I’d like help planning an application or trip'],
  omnichannel: [
    'تبدأ الاشتراكات من 49 دولاراً شهرياً. أخبرنا بعدد الموظفين وقنوات التواصل لتجربة طريقة توزيع المحادثات.',
    'From $49 a month. Tell us your team size and messaging channels for a walkthrough of how to assign and follow up on conversations.',
    'أريد عرضاً لمنصة المحادثات', 'I’d like an inbox demo'],
  infrastructure: [
    'البريد المؤسسي يبدأ من 120 دولاراً سنوياً. اذكر عدد الحسابات واسم النطاق لتحديد خطة الاستضافة والنقل.',
    'Business email starts at $120 a year. Share your domain and mailbox count for a hosting and migration estimate.',
    'أريد عرض سعر للبريد المؤسسي', 'I’d like a business email quote'],
  training: [
    'تبدأ البرامج من 250 دولاراً. اذكر الموضوع وعدد المشاركين ومستواهم لنقترح ورشة عملية.',
    'Training starts at $250 per track. Tell us the topic, group size and experience level for a tailored workshop outline.',
    'أريد تنظيم ورشة تدريبية', 'I’d like to arrange a workshop'],
  'cybersecurity-forensics': [
    'التقييم الأولي مجاني. ابدأ بوصف عام فقط. لا ترسل صوراً خاصة أو كلمات مرور أو رموز تحقق.',
    'Initial assessment is free. Start with a general description. Keep private images, passwords and verification codes out of chat.',
    'أحتاج إلى تواصل خاص', 'Please contact me privately'],
};
export function chatLink(id, ar) {
  const text = offers[id][ar ? 2 : 3];
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '972522977790';
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent((ar ? 'من موقع أتلا هاب، ' : 'From the AtlaHub site, ') + text);
}
