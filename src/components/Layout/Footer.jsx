import Link from 'next/link';
import Image from 'next/image';
import logo from '@/assets/images/AtlaHub_Tech_Logo.png';
import { getCareersContent } from '@/lib/careers';

export default function Footer({ lang = 'en', navData, brandData, footerData }) {
	const homePath = `/${lang}`;
	const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '972522977790';
	const whatsappUrl = `https://wa.me/${whatsappNumber}`;

	const { hasActiveJobs: showCareers } = getCareersContent(lang);

	return (
		<footer className="bg-gray-900 text-white font-cairo border-t-4 border-brand-blue">
			<div className="container mx-auto px-6 py-12">
				<div className="grid grid-cols-1 md:grid-cols-4 gap-8">
					<div className="md:col-span-2">
						<Link
							href={homePath}
							className="group flex items-center transition-all duration-300 hover:opacity-90"
						>
							<div className="relative h-10 w-40 md:h-14 md:w-56 flex items-center">
								<Image
									src={logo}
									alt={`${brandData?.part1 || ''}${brandData?.part2 || ''} Logo`}
									fill
									className="object-contain object-left rtl:object-right"
								/>
							</div>
						</Link>
						<p className="mt-4 max-w-sm leading-relaxed text-slate-200">
							{footerData?.description}
						</p>
					</div>

					<div>
						<h3 className="text-lg font-bold mb-4 text-brand-blue-light">{footerData?.quickLinksTitle}</h3>
						<ul className="space-y-2">
							<li><Link href={`/${lang}/anti-blackmail`} className="text-rose-300 font-semibold transition-colors duration-300 hover:text-rose-200">{lang === 'ar' ? 'خط ساخن للابتزاز الإلكتروني للأفراد 24/7' : '24/7 Anti-Blackmail Hotline (Individuals)'}</Link></li>
							<li><Link href={`/${lang}/services`} className="text-slate-200 transition-colors duration-300 hover:text-white">{navData?.services}</Link></li>
							<li><Link href={`/${lang}/pricing`} className="text-slate-200 transition-colors duration-300 hover:text-white">{lang === 'ar' ? 'الأسعار والباقات' : 'Pricing & Packages'}</Link></li>
							<li><Link href={`/${lang}/portfolio`} className="text-slate-200 transition-colors duration-300 hover:text-white">{navData?.portfolio}</Link></li>
							<li><Link href={`/${lang}/about`} className="text-slate-200 transition-colors duration-300 hover:text-white">{navData?.about}</Link></li>
							<li><Link href={`/${lang}/contact`} className="text-slate-200 transition-colors duration-300 hover:text-white">{navData?.contact || (lang === 'ar' ? 'تواصل معنا' : 'Contact')}</Link></li>
							{showCareers && (
								<li><Link href={`/${lang}/careers`} className="text-slate-200 transition-colors duration-300 hover:text-white">{navData?.careers || (lang === 'ar' ? 'الوظائف' : 'Careers')}</Link></li>
							)}
							<li><Link href={`/${lang}/privacy`} className="text-slate-200 transition-colors duration-300 hover:text-white">{lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}</Link></li>
							<li><Link href="/llms.txt" className="text-slate-300 text-xs font-mono transition-colors duration-300 hover:text-brand-blue-light">llms.txt (AI Guide)</Link></li>
							<li><Link href={`/${lang}/admin/login`} className="text-slate-200 transition-colors duration-300 hover:text-brand-blue-light">{footerData?.adminPortal}</Link></li>
						</ul>
					</div>

					<div>
						<h3 className="text-lg font-bold mb-4 text-brand-blue-light">{footerData?.contactTitle}</h3>
						<ul className="space-y-2 text-slate-200">
							<li>
								<a href="mailto:info@atlahub.tech" className="hover:text-white transition-colors">info@atlahub.tech</a>
							</li>
							<li>
								<a href="mailto:azayed@atlahub.tech" className="hover:text-white transition-colors text-slate-300 text-sm">azayed@atlahub.tech</a>
							</li>
							<li className="font-semibold text-white mt-2">{footerData?.emergency}</li>
							<li>
								<a
									href={whatsappUrl}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-blue-light px-4 py-2 font-tajawal text-sm font-semibold text-white transition hover:opacity-90"
								>
									WhatsApp
								</a>
							</li>
							<li className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300">
								<a
									href="https://www.linkedin.com/company/atlahub-tech"
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-brand-blue-light transition-colors"
								>
									LinkedIn
								</a>
								<span aria-hidden="true">·</span>
								<a
									href="https://www.facebook.com/AtlaHub"
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-brand-blue-light transition-colors"
								>
									Facebook
								</a>
								<span aria-hidden="true">·</span>
								<a
									href="https://github.com/AhMad-Zayed"
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-brand-blue-light transition-colors"
								>
									GitHub
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className="mt-12 border-t border-gray-800 pt-8 text-center text-sm text-slate-200">
					<p>&copy; {new Date().getFullYear()} {brandData?.part1}{brandData?.part2}. {footerData?.copyright} {footerData?.founder}</p>
				</div>
			</div>
		</footer>
	);
}
