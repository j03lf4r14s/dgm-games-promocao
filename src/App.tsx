import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, Check, Clock3, Copy, Gamepad2, Menu, Search, ShieldCheck, ShoppingBag, Sparkles, X } from "lucide-react";
import loja from "./config/loja.json";
import jogosData from "./data/jogos.json";

type Plataforma = "PS4" | "PS5" | "PS4/PS5";
type Jogo = {
  id: string;
  nome: string;
  plataforma: Plataforma;
  categoria: string;
  categorias?: string[];
  preco: number;
  edicao?: string;
  descricao?: string;
  destaque?: boolean;
  disponibilidade?: "consultar" | "disponivel" | "indisponivel";
  capa?: string | null;
  alt?: string;
};

type Sort = "relevancia" | "menor-preco" | "maior-preco" | "alfabetica";
const jogos = jogosData as Jogo[];
const categorias = ["Todas", "Destaques", "Ação", "Aventura", "RPG", "Luta", "Futebol", "Esporte", "Corrida", "Tiro", "Terror", "Simulação", "Estratégia", "Plataforma", "Casual", "Sobrevivência"];
const formatarPreco = (valor: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
const validade = new Date(`${loja.cupom.validade}T23:59:59-03:00`);
const dataValidade = validade.toLocaleDateString("pt-BR");

function App() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [plataforma, setPlataforma] = useState("Todas");
  const [ordem, setOrdem] = useState<Sort>("relevancia");
  const [selecionado, setSelecionado] = useState<Jogo | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [copiado, setCopiado] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const promocaoAtiva = agora <= validade.getTime();
  const desconto = promocaoAtiva ? loja.cupom.descontoPercentual : 0;

  useEffect(() => {
    const timer = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selecionado) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelecionado(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selecionado]);

  const resultados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const filtrados = jogos.filter((jogo) => {
      const combinaBusca = !termo || `${jogo.nome} ${jogo.categoria} ${(jogo.categorias ?? []).join(" ")}`.toLocaleLowerCase("pt-BR").includes(termo);
      const combinaCategoria = categoria === "Todas" || (categoria === "Destaques" ? jogo.destaque : jogo.categoria === categoria || jogo.categorias?.includes(categoria));
      const combinaPlataforma = plataforma === "Todas" || jogo.plataforma === plataforma || jogo.plataforma === "PS4/PS5";
      return combinaBusca && combinaCategoria && combinaPlataforma;
    });
    return filtrados.sort((a, b) => {
      if (ordem === "menor-preco") return a.preco - b.preco;
      if (ordem === "maior-preco") return b.preco - a.preco;
      if (ordem === "alfabetica") return a.nome.localeCompare(b.nome, "pt-BR");
      return Number(Boolean(b.destaque)) - Number(Boolean(a.destaque)) || a.nome.localeCompare(b.nome, "pt-BR");
    });
  }, [busca, categoria, plataforma, ordem]);

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      window.prompt("Copie o texto abaixo:", texto);
    }
  }

  function mensagemJogo(jogo: Jogo) {
    const final = jogo.preco * (1 - desconto / 100);
    return `${loja.mensagens.pedido.replace("{loja}", loja.nome)}\n\nJogo: ${jogo.nome}\nPlataforma: ${jogo.plataforma}\nEdição: ${jogo.edicao || "A confirmar"}\nPreço promocional: ${formatarPreco(jogo.preco)}\nCupom: ${promocaoAtiva ? loja.cupom.codigo : "Promoção encerrada"}\nPreço final: ${formatarPreco(final)}\n\nGostaria de confirmar a disponibilidade e receber informações sobre ativação e entrega.`;
  }

  function linkWhatsApp(mensagem: string) {
    const numero = loja.whatsappNumero.replace(/\D/g, "");
    return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
  }

  const listaTexto = `Catálogo ${loja.nome}\n${jogos.map((jogo) => `${jogo.nome} — ${jogo.plataforma} — ${formatarPreco(jogo.preco)}${promocaoAtiva ? ` | com ${loja.cupom.codigo}: ${formatarPreco(jogo.preco * (1 - desconto / 100))}` : ""}`).join("\n")}\n\n${promocaoAtiva ? `Cupom ${loja.cupom.codigo}: ${desconto}% adicionais até ${dataValidade}.` : "A promoção encerrou."}`;
  const mensagemPromocao = loja.mensagens.promocao.replace("{loja}", loja.nome).replace("{cupom}", loja.cupom.codigo).replace("{desconto}", String(desconto)).replace("{validade}", dataValidade);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#inicio" aria-label="DGM Games, início"><span className="brand-icon"><Gamepad2 size={22} /></span><span>DGM<span className="brand-accent"> GAMES</span></span></a>
          <button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuAberto(!menuAberto)}>{menuAberto ? <X /> : <Menu />}</button>
          <nav className={menuAberto ? "nav-links open" : "nav-links"}>
            <a href="#catalogo" onClick={() => setMenuAberto(false)}>Catálogo</a>
            <a href="#promocao" onClick={() => setMenuAberto(false)}>Promoção</a>
            <button className="nav-coupon" onClick={() => copiar(loja.cupom.codigo)}><Copy size={14} /> {copiado ? "Copiado!" : loja.cupom.codigo}</button>
          </nav>
        </div>
      </header>

      <main id="inicio">
        <section className="hero shell">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot" /> VITRINE GAMER · PS4 & PS5</div>
            <h1>SUA PRÓXIMA<br />FASE <span>COMEÇA AQUI.</span></h1>
            <p>Encontre seu próximo jogo, confira os detalhes e fale com a gente para consultar disponibilidade.</p>
            <div className="hero-actions"><a className="button button-primary" href="#catalogo">Explorar catálogo <ArrowDown size={17} /></a><span className="hero-platform"><Gamepad2 size={16} /> Playstation 4 & 5</span></div>
            <div className="hero-stats"><div><strong>{jogos.length.toString().padStart(2, "0")}</strong><span>jogos no catálogo</span></div><i /><div><strong>12<span>%</span></strong><span>desconto adicional*</span></div><i /><div><strong>PS4<span>/</span>5</strong><span>plataformas</span></div></div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-disc"><Gamepad2 size={126} strokeWidth={1} /><span>DGM</span></div><div className="floating-tag tag-top"><Sparkles size={15} /> GAME ON</div><div className="floating-tag tag-bottom"><span className="tag-dot" /> LEVEL UP</div></div>
          <div className="hero-glow" />
        </section>

        <section className="promo-strip shell" id="promocao">
          <div className="promo-icon"><Sparkles size={22} /></div><div className="promo-content"><span className="promo-label">BÔNUS NA SUA COMPRA</span><strong>{promocaoAtiva ? `${desconto}% OFF EXTRA` : "PROMOÇÃO ENCERRADA"}</strong><span className="promo-description">{promocaoAtiva ? `Use o cupom ${loja.cupom.codigo} até ${dataValidade}` : `O cupom ${loja.cupom.codigo} não está mais ativo`}</span></div>
          {promocaoAtiva && <button className="coupon-copy" onClick={() => copiar(loja.cupom.codigo)}><span>{loja.cupom.codigo}</span>{copiado ? <Check size={17} /> : <Copy size={16} />}</button>}
          {promocaoAtiva && <div className="promo-timer"><Clock3 size={16} /><span>Válido até <b>{dataValidade}</b></span></div>}
        </section>

        <section className="trust-row shell"><div><ShieldCheck size={18} /><span>Atendimento direto</span></div><div><ShoppingBag size={18} /><span>Consulte disponibilidade</span></div><div><Gamepad2 size={18} /><span>Jogos para PlayStation</span></div></section>

        <section className="catalog shell" id="catalogo">
          <div className="section-heading"><div><span className="eyebrow">ESCOLHA SEU PRÓXIMO JOGO</span><h2>CATÁLOGO<span>.</span></h2></div><div className="catalog-actions"><button className="text-action" onClick={() => copiar(listaTexto)}><Copy size={15} /> Copiar lista</button><a className="text-action" href={linkWhatsApp(mensagemPromocao)} target="_blank" rel="noreferrer">Compartilhar promoção <ArrowRight size={15} /></a></div></div>
          {loja.catalogo.aviso && <div className="catalog-notice"><span>!</span><p>{loja.catalogo.aviso}</p></div>}
          <div className="filter-panel">
            <label className="search-box"><Search size={18} /><input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar por jogo ou gênero..." aria-label="Buscar por jogo ou gênero" /></label>
            <label className="select-wrap"><span>Plataforma</span><select value={plataforma} onChange={(event) => setPlataforma(event.target.value)}><option>Todas</option><option>PS4</option><option>PS5</option></select></label>
            <label className="select-wrap sort-select"><span>Ordenar</span><select value={ordem} onChange={(event) => setOrdem(event.target.value as Sort)}><option value="relevancia">Relevância</option><option value="menor-preco">Menor preço</option><option value="maior-preco">Maior preço</option><option value="alfabetica">A–Z</option></select></label>
          </div>
          <div className="category-row" aria-label="Filtrar por categoria">{categorias.map((item) => <button key={item} className={categoria === item ? "category-chip selected" : "category-chip"} onClick={() => setCategoria(item)}>{item}</button>)}</div>
          <div className="results-line"><span><b>{resultados.length}</b> {resultados.length === 1 ? "jogo encontrado" : "jogos encontrados"}</span><button onClick={() => { setBusca(""); setCategoria("Todas"); setPlataforma("Todas"); setOrdem("relevancia"); }}>Limpar filtros</button></div>
          {resultados.length > 0 ? <div className="game-grid">{resultados.map((jogo) => {
            const final = jogo.preco * (1 - desconto / 100);
            return <article className="game-card" key={jogo.id}>
              <button className="cover-button" onClick={() => setSelecionado(jogo)} aria-label={`Ver detalhes de ${jogo.nome}`}>
                {jogo.capa ? <img src={jogo.capa} alt={jogo.alt || `Capa de ${jogo.nome}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="cover-placeholder"><Gamepad2 size={42} /><span>DGM GAMES</span></div>}
                {jogo.destaque && <span className="featured-label"><Sparkles size={12} /> DESTAQUE</span>}
              </button>
              <div className="game-info"><div className="game-meta"><span>{jogo.categoria}</span><span>{jogo.plataforma}</span></div><button className="game-title" onClick={() => setSelecionado(jogo)}>{jogo.nome}</button><div className="game-pricing"><span>Preço promocional</span><strong>{formatarPreco(jogo.preco)}</strong></div>{promocaoAtiva && <div className="final-price"><span>{loja.cupom.codigo} · -{desconto}%</span><strong>{formatarPreco(final)}</strong></div>}<button className="details-button" onClick={() => setSelecionado(jogo)}>Ver detalhes <ArrowRight size={15} /></button></div>
            </article>;
          })}</div> : <div className="empty-state"><div className="empty-icon"><Gamepad2 size={30} /></div><h3>{jogos.length === 0 ? "Estamos preparando o catálogo" : "Nenhum jogo encontrado"}</h3><p>{jogos.length === 0 ? "Os títulos, preços e plataformas serão exibidos aqui assim que os dados oficiais forem cadastrados." : "Tente mudar a busca ou os filtros para encontrar seu jogo."}</p>{jogos.length > 0 && <button className="button button-secondary" onClick={() => { setBusca(""); setCategoria("Todas"); setPlataforma("Todas"); }}>Limpar filtros</button>}</div>}
        </section>

        <section className="help-banner shell"><div className="help-mark"><Gamepad2 size={28} /></div><div><span className="eyebrow">FICOU COM DÚVIDA?</span><h2>Vamos encontrar seu próximo jogo.</h2><p>Consulte disponibilidade e condições com nosso atendimento.</p></div><a href={linkWhatsApp("Olá! Gostaria de consultar o catálogo e a disponibilidade dos jogos da DGM GAMES.")} target="_blank" rel="noreferrer" className="button button-primary">Falar com atendimento <ArrowRight size={17} /></a></section>
      </main>

      <footer className="footer"><div className="shell footer-inner"><a className="brand" href="#inicio"><span className="brand-icon"><Gamepad2 size={20} /></span><span>DGM<span className="brand-accent"> GAMES</span></span></a><p>Uma vitrine de jogos. Atendimento e pedidos pelo WhatsApp.</p><span className="footer-copy">© {new Date().getFullYear()} DGM GAMES</span></div><div className="shell footer-terms">{loja.condicoes} A loja não processa pagamentos pelo site.</div></footer>

      {selecionado && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelecionado(null); }}><section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setSelecionado(null)} aria-label="Fechar detalhes"><X size={20} /></button><div className="modal-cover">{selecionado.capa ? <img src={selecionado.capa} alt={selecionado.alt || `Capa de ${selecionado.nome}`} /> : <div className="cover-placeholder"><Gamepad2 size={52} /><span>DGM GAMES</span></div>}</div><div className="modal-body"><div className="game-meta"><span>{selecionado.categoria}</span><span>{selecionado.plataforma}</span></div><h2 id="modal-title">{selecionado.nome}</h2><p className="modal-edition">{selecionado.edicao || "Edição a confirmar"}</p><p className="modal-description">{selecionado.descricao || "Consulte o atendimento para mais informações sobre este jogo."}</p><div className="modal-price"><span>Preço promocional</span><strong>{formatarPreco(selecionado.preco)}</strong></div>{promocaoAtiva && <div className="modal-final"><span>Com cupom {loja.cupom.codigo} (-{desconto}%)</span><strong>{formatarPreco(selecionado.preco * (1 - desconto / 100))}</strong></div>}<div className="activation-note"><ShieldCheck size={18} /><p>{loja.ativacaoEntrega.texto}</p></div>{selecionado.disponibilidade !== "disponivel" && <p className="availability-note">Disponibilidade: confirme com o atendimento.</p>}<a className="button button-whatsapp" href={linkWhatsApp(mensagemJogo(selecionado))} target="_blank" rel="noreferrer">QUERO ESTE JOGO <ArrowRight size={17} /></a><a className="modal-share" href={linkWhatsApp(mensagemJogo(selecionado))} target="_blank" rel="noreferrer">Consultar disponibilidade e ativação</a></div></section></div>}
    </>
  );
}

export default App;
