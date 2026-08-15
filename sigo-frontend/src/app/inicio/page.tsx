"use client";

import Image from "next/image";
import Link from "next/link";

const benefits = [
  { number: "01", title: "Operacao centralizada", description: "Clientes, veiculos, servicos, estoque e ordens reunidos em um fluxo claro." },
  { number: "02", title: "Decisoes mais rapidas", description: "Informacoes organizadas para acompanhar prazos, custos e produtividade sem planilhas soltas." },
  { number: "03", title: "Experiencia conectada", description: "Oficina, equipe e cliente consultam exatamente o que precisam, com acesso por perfil." },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f8fc] text-slate-950">
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link href="/inicio" className="flex items-center gap-3 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
              <Image src="/logo_siga.jpg" alt="SIGO" width={34} height={34} className="h-8 w-8 rounded-xl object-cover" />
            </span>
            <span><span className="block text-lg font-bold tracking-[0.16em]">SIGO</span><span className="block text-[10px] uppercase tracking-[0.28em] text-white/55">Gestao de oficinas</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
            <a href="#plataforma" className="transition hover:text-white">Plataforma</a>
            <a href="#gestao" className="transition hover:text-white">Gestao</a>
            <a href="#resultados" className="transition hover:text-white">Resultados</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/cadastro" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:text-white sm:block">Criar conta</Link>
            <Link href="/login" className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 sm:px-5">Entrar</Link>
          </div>
        </div>
      </header>

      <section className="relative isolate min-h-[760px] bg-[#071528] text-white lg:min-h-[820px]">
        <Image src="/oficina-stock.jpg" alt="Profissional realizando manutencao em uma oficina" fill priority sizes="100vw" className="object-cover object-center opacity-[0.45]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,21,40,1)_0%,rgba(7,21,40,.94)_42%,rgba(7,21,40,.35)_78%,rgba(7,21,40,.18)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_40%,rgba(37,99,235,.28),transparent_34%)]" />
        <div className="relative mx-auto flex min-h-[760px] max-w-7xl items-center px-5 pb-20 pt-32 sm:px-8 lg:min-h-[820px] lg:px-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-200 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_18px_rgba(103,232,249,.9)]" />Gestao inteligente para oficinas
            </div>
            <h1 className="mt-8 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl">Sua oficina em movimento. <span className="text-sky-300">Sua gestao no controle.</span></h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">O SIGO conecta atendimento, equipe, estoque e financeiro em uma experiencia simples, segura e preparada para crescer com o seu negocio.</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/cadastro" className="inline-flex items-center justify-center rounded-full bg-blue-500 px-7 py-4 text-sm font-bold text-white shadow-[0_20px_55px_-20px_rgba(59,130,246,.9)] transition hover:-translate-y-1 hover:bg-blue-400">Comecar agora <span className="ml-3 text-lg">→</span></Link>
              <a href="#plataforma" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10">Conhecer a plataforma</a>
            </div>
            <div className="mt-14 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/10 pt-7 sm:grid-cols-3">
              <div><strong className="block text-2xl font-semibold">360°</strong><span className="mt-1 block text-xs text-slate-400">Visao da operacao</span></div>
              <div><strong className="block text-2xl font-semibold">1 lugar</strong><span className="mt-1 block text-xs text-slate-400">Toda a rotina conectada</span></div>
              <div className="col-span-2 sm:col-span-1"><strong className="block text-2xl font-semibold">24/7</strong><span className="mt-1 block text-xs text-slate-400">Informacao disponivel</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="plataforma" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[0.28em] text-blue-600">Plataforma completa</p><h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] text-slate-950 sm:text-5xl">Menos improviso.<br />Mais previsibilidade.</h2></div>
          <p className="max-w-2xl text-lg leading-8 text-slate-600 lg:justify-self-end">Da entrada do veiculo ao fechamento da ordem, cada etapa fica registrada e acessivel para quem realmente precisa dela.</p>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {benefits.map((benefit) => (
            <article key={benefit.number} className="group rounded-[28px] border border-slate-200 bg-white p-7 shadow-[0_24px_70px_-48px_rgba(15,23,42,.35)] transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_30px_80px_-42px_rgba(37,99,235,.35)]">
              <span className="text-xs font-bold tracking-[0.22em] text-blue-600">{benefit.number}</span><h3 className="mt-12 text-xl font-semibold text-slate-950">{benefit.title}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="gestao" className="bg-white py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-10">
          <div className="relative min-h-[440px] overflow-hidden rounded-[36px] bg-slate-100 sm:min-h-[560px]">
            <Image src="/gestao-stock.jpg" alt="Equipe administrativa reunida para planejar resultados" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-x-5 bottom-5 rounded-3xl border border-white/30 bg-slate-950/75 p-6 text-white backdrop-blur-xl sm:inset-x-8 sm:bottom-8"><p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300">Equipe alinhada</p><p className="mt-2 text-lg font-semibold">Permissoes por perfil mantem cada pessoa focada no que importa.</p></div>
          </div>
          <div className="lg:pl-10">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-blue-600">Gestao com clareza</p><h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">Uma rotina mais leve para quem administra e para quem executa.</h2><p className="mt-6 text-lg leading-8 text-slate-600">Organize responsabilidades, acompanhe servicos e mantenha o historico da oficina consistente. O resultado e uma equipe mais autonoma e um atendimento mais confiavel.</p>
            <ul className="mt-8 grid gap-4 text-sm font-semibold text-slate-700 sm:grid-cols-2">{["Acessos por perfil", "Historico centralizado", "Navegacao objetiva", "Atendimento rastreavel"].map((item) => <li key={item} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600">✓</span>{item}</li>)}</ul>
          </div>
        </div>
      </section>

      <section id="resultados" className="bg-[#071528] py-24 text-white lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-10">
          <div className="order-2 lg:order-1"><p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-300">Resultado que aparece</p><h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">Controle financeiro com contexto operacional.</h2><p className="mt-6 text-lg leading-8 text-slate-300">Custos, servicos, pecas e descontos deixam de ser informacoes isoladas. Com dados estruturados, fica mais simples enxergar margens e tomar decisoes melhores.</p><Link href="/login" className="mt-9 inline-flex items-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5">Acessar o SIGO <span className="ml-3">→</span></Link></div>
          <div className="relative order-1 min-h-[420px] overflow-hidden rounded-[36px] lg:order-2 lg:min-h-[540px]"><Image src="/economia-stock.jpg" alt="Analise financeira e indicadores de economia" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" /></div>
        </div>
      </section>

      <section className="bg-white px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,#1d4ed8,#2563eb_48%,#0ea5e9)] px-6 py-14 text-center text-white shadow-[0_35px_100px_-45px_rgba(37,99,235,.75)] sm:px-12 lg:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-100">Pronto para evoluir?</p><h2 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Transforme a rotina da sua oficina em uma operacao mais inteligente.</h2><p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100">Comece a organizar atendimentos, equipe e resultados com uma experiencia criada para o dia a dia automotivo.</p><div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/cadastro" className="rounded-full bg-white px-7 py-4 text-sm font-bold text-blue-700">Criar minha conta</Link><Link href="/login" className="rounded-full border border-white/30 px-7 py-4 text-sm font-bold text-white">Ja tenho acesso</Link></div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-[#f6f8fc] px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><Image src="/logo_siga.jpg" alt="SIGO" width={32} height={32} className="h-8 w-8 rounded-xl object-cover" /><span className="font-bold tracking-[0.14em] text-slate-900">SIGO</span></div><p>Gestao conectada para oficinas que querem crescer.</p><p>© {new Date().getFullYear()} SIGO</p></div>
      </footer>
    </main>
  );
}
