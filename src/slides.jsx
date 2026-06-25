import { Fragment } from "react";
import { motion } from "framer-motion";
import {
  VenetianMask, MessageSquareText, BookOpen, Quote, ScrollText, Building2,
  Gem, Flame, Zap, MessagesSquare, Scale, TriangleAlert, Unlink, Brain, ArrowRight,
  Feather, Calendar, Ban, PartyPopper, DoorOpen, Skull,
} from "lucide-react";
import { container, item, pop } from "./motion.js";

const Wrap = ({ children }) => (
  <motion.div className="slide-inner" variants={container} initial="hidden" animate="show">
    {children}
  </motion.div>
);

const Badge = ({ icon: Icon, red }) => (
  <span className={"badge" + (red ? " red" : "")}><Icon strokeWidth={2} /></span>
);

/* 1 — Capa */
function Cover() {
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Conto brasileiro · Estudo de comunicação</motion.span>
      <motion.h1 className="cover-title" variants={item}>
        Análise dos elementos de<br />comunicação no conto
      </motion.h1>
      <motion.div className="cover-story" variants={item}>
        Feliz Ano Novo, <em>de Rubem Fonseca</em>
      </motion.div>
      <motion.p className="cover-sub" variants={item}>
        Quando falta diálogo entre dois mundos, a violência ocupa o lugar da palavra.
      </motion.p>
      <motion.div className="divider" variants={item}><span className="dot-d" /></motion.div>
      <motion.div className="team" variants={item}>
        <span><span className="name">Ana Carolina Zorzi Pegoraro</span> · Psicologia</span>
        <span><span className="name">Eduardo Nitz Rodrigues</span> · ADS</span>
        <span><span className="name">Iasmin Berchon Xavier</span> · Direito</span>
        <span><span className="name">Luiz Henrique Zenatti</span> · Direito</span>
      </motion.div>
    </Wrap>
  );
}

/* 2 — Autor e contexto */
function Context() {
  const facts = [
    { ic: Feather, v: "1925–2020", l: "Autor", p: "Rubem Fonseca, um dos grandes nomes do conto brasileiro moderno." },
    { ic: Calendar, v: "1975", l: "Publicação", p: "Conto que dá título ao livro, marcado pelo realismo urbano e pela linguagem crua." },
    { ic: Ban, v: "Censurado", l: "Repressão", p: "Apreendido em 1976 pela ditadura militar, acusado de “ofender a moral”." },
  ];
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Autor e contexto</motion.span>
      <motion.h2 className="title" variants={item}>Rubem Fonseca e o Brasil de 1975</motion.h2>
      <motion.p className="body" variants={item} style={{ marginTop: "1.2rem", maxWidth: "60ch" }}>
        Mestre do <span className="gold">realismo urbano</span>, Fonseca retrata a violência das grandes
        cidades sem suavizá-la. A obra é tão direta que foi <span className="red">apreendida pela censura</span> —
        prova de como sua linguagem incomodava o poder.
      </motion.p>
      <div className="facts">
        {facts.map((f) => (
          <motion.div className="card fact" variants={pop} key={f.l}>
            <Badge icon={f.ic} />
            <div className="v">{f.v}</div>
            <div className="l">{f.l}</div>
            <div className="p">{f.p}</div>
          </motion.div>
        ))}
      </div>
    </Wrap>
  );
}

/* 3 — O enredo */
function Synopsis() {
  const beats = [
    { ic: PartyPopper, s: "Ponto 01", t: "O réveillon", p: "De um lado, a opulência de uma mansão em festa; do outro, a fome e o tédio na periferia." },
    { ic: DoorOpen, s: "Ponto 02", t: "O assalto", p: "Três homens armados invadem a casa e transformam a comemoração em terror.", red: true },
    { ic: Skull, s: "Ponto 03", t: "A brutalidade", p: "A violência é fria e gratuita: o narrador relata tudo sem culpa nem remorso." },
  ];
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>O enredo</motion.span>
      <motion.h2 className="title" variants={item}>O conto em poucas palavras</motion.h2>
      <motion.p className="lede" variants={item} style={{ marginTop: "1.1rem", maxWidth: "44ch" }}>
        Na virada do ano, homens da periferia decidem <span className="red">invadir uma festa de réveillon</span>{" "}
        numa mansão de luxo. O encontro entre os dois mundos acontece{" "}
        <span className="gold">pela arma, não pela palavra</span>.
      </motion.p>
      <div className="beats">
        {beats.map((b) => (
          <motion.div className={"card beat" + (b.red ? " hot" : "")} variants={pop} key={b.s}>
            <Badge icon={b.ic} red={b.red} />
            <div className="step">{b.s}</div>
            <div className="bt">{b.t}</div>
            <div className="bp">{b.p}</div>
          </motion.div>
        ))}
      </div>
    </Wrap>
  );
}

/* 4 — Tese */
function Thesis() {
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Ponto de partida</motion.span>
      <motion.h2 className="title" variants={item}>Feliz Ano Novo</motion.h2>
      <motion.span className="quote-mark" variants={item} style={{ marginTop: "1.4rem" }}>“</motion.span>
      <motion.p className="lede" variants={item} style={{ maxWidth: "22ch", marginTop: "0.4rem" }}>
        Rubem Fonseca não retrata apenas um assalto. Ele expõe o{" "}
        <span className="gold">fracasso da comunicação</span> entre grupos sociais,
        mostrando como a <span className="red">violência passa a ocupar o espaço do diálogo</span>.
      </motion.p>
    </Wrap>
  );
}

/* 3 — Elementos da comunicação */
function Elements() {
  const nodes = [
    { ic: VenetianMask, k: "Emissor", d: "o narrador-personagem" },
    { ic: MessageSquareText, k: "Mensagem", d: "crítica à desigualdade e à ruptura social", red: true },
    { ic: BookOpen, k: "Receptor", d: "o leitor" },
  ];
  const chips = [
    { ic: Quote, k: "Código", d: "linguagem coloquial e direta" },
    { ic: ScrollText, k: "Canal", d: "o texto literário" },
    { ic: Building2, k: "Contexto", d: "Brasil urbano e desigual" },
  ];
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Teoria aplicada</motion.span>
      <motion.h2 className="title" variants={item} style={{ marginBottom: "clamp(1.4rem,4vh,2.4rem)" }}>
        Os elementos da comunicação
      </motion.h2>
      <div className="flow">
        {nodes.map((n, i) => (
          <Fragment key={n.k}>
            <motion.div className={"card node" + (n.red ? " hot" : "")} variants={pop}>
              <Badge icon={n.ic} red={n.red} />
              <div className="k">{n.k}</div>
              <div className="d">{n.d}</div>
            </motion.div>
            {i < 2 && (
              <motion.div className="arrow" variants={item}><ArrowRight /></motion.div>
            )}
          </Fragment>
        ))}
      </div>
      <div className="chips">
        {chips.map((c) => (
          <motion.div className="card chip" variants={item} key={c.k}>
            <Badge icon={c.ic} />
            <div>
              <div className="k">{c.k}</div>
              <div className="d">{c.d}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </Wrap>
  );
}

/* 4 — Ruídos */
function Noise() {
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Onde a mensagem trava</motion.span>
      <motion.h2 className="title" variants={item} style={{ marginBottom: "clamp(1.2rem,4vh,2rem)" }}>
        Ruídos na comunicação
      </motion.h2>
      <div className="clash">
        <motion.div className="card stance" variants={pop}>
          <div className="row"><Badge icon={Gem} /><span className="lbl">Para os moradores da mansão</span></div>
          <div className="big gold">a riqueza é natural</div>
        </motion.div>
        <motion.div className="zap" variants={pop}><Zap /></motion.div>
        <motion.div className="card stance hot" variants={pop}>
          <div className="row"><Badge icon={Flame} red /><span className="lbl">Para os assaltantes</span></div>
          <div className="big red">a riqueza parece injustiça</div>
        </motion.div>
      </div>
      <motion.div className="question" variants={item}>
        Por que esses grupos só conseguem se encontrar <span className="red b">através da violência?</span>
      </motion.div>
    </Wrap>
  );
}

/* 5 — Linguagem */
function Language() {
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>O código em ação</motion.span>
      <motion.h2 className="title" variants={item} style={{ marginBottom: "clamp(1.2rem,4vh,2rem)" }}>
        A linguagem utilizada
      </motion.h2>
      <div className="grid two">
        <motion.div className="card" variants={pop}>
          <div className="row"><Badge icon={MessagesSquare} /><span className="card-h">Tipo de linguagem</span></div>
          <ul className="ticks">
            <li>Coloquial, direta e agressiva</li>
            <li>Uso de gírias e forte oralidade</li>
            <li>Narrativa em primeira pessoa</li>
          </ul>
        </motion.div>
        <motion.div className="card hot" variants={pop}>
          <div className="row"><Badge icon={Scale} red /><span className="card-h">Linguagem e crítica social</span></div>
          <ul className="ticks redticks">
            <li>Reflete a exclusão social dos personagens</li>
            <li>Reforça a desigualdade entre as classes</li>
            <li>Transforma a linguagem em instrumento de crítica</li>
          </ul>
        </motion.div>
      </div>
    </Wrap>
  );
}

/* 6 — Impacto social */
function Impact() {
  const cards = [
    { ic: TriangleAlert, t: "Causa", d: "a desigualdade social", red: true },
    { ic: Unlink, t: "Efeito", d: "ruptura do diálogo" },
    { ic: Brain, t: "Resposta", d: "reflexão no leitor" },
  ];
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Efeito no receptor</motion.span>
      <motion.h2 className="title" variants={item} style={{ marginBottom: "clamp(1.2rem,4vh,2rem)" }}>
        Comunicação e impacto social
      </motion.h2>
      <div className="split">
        <motion.p className="lede" variants={item}>
          A <span className="red">violência não surge do nada</span>. Ela aparece numa sociedade de
          grandes diferenças, onde as pessoas já não enxergam a realidade umas das outras.
          <span className="gold"> Fonseca critica a desigualdade</span> e provoca o leitor a refletir.
        </motion.p>
        <div className="impact-cards">
          {cards.map((c) => (
            <motion.div className={"card row" + (c.red ? " hot" : "")} variants={pop} key={c.t}>
              <Badge icon={c.ic} red={c.red} />
              <div>
                <div className="card-h" style={{ fontSize: "1.05rem" }}>{c.t}</div>
                <div className="card-p" style={{ marginTop: 0 }}>{c.d}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

/* 7 — Conclusão */
function Conclusion() {
  return (
    <Wrap>
      <motion.span className="eyebrow" variants={item}>Conclusão</motion.span>
      <motion.h2 className="title" variants={item} style={{ fontSize: "clamp(1.9rem,5.2vw,3.4rem)" }}>
        Linguagem, contexto e ruído moldam as relações
      </motion.h2>
      <motion.p className="body" variants={item} style={{ marginTop: "1.6rem", maxWidth: "62ch" }}>
        Ao ligar o conto aos conceitos da Comunicação, vemos que a obra evidencia como a{" "}
        <span className="gold b">linguagem, o contexto e os ruídos comunicativos</span> moldam as relações humanas.
      </motion.p>
      <motion.p className="body" variants={item} style={{ marginTop: "1.1rem", maxWidth: "62ch" }}>
        Mais do que retratar um crime, Rubem Fonseca constrói uma narrativa que{" "}
        <span className="gold b">provoca reflexão</span> e desafia o leitor a compreender realidades diferentes da sua.
      </motion.p>
    </Wrap>
  );
}

/* 8 — Obrigado */
function Thanks() {
  return (
    <Wrap>
      <motion.h2 className="cover-title" variants={item} style={{ fontSize: "clamp(2.8rem,10vw,5.5rem)" }}>
        Obrigado!
      </motion.h2>
      <motion.div className="cover-story" variants={item} style={{ marginTop: "0.6rem" }}>
        <em>Boa noite a todos!</em>
      </motion.div>
      <motion.div className="team" variants={item} style={{ marginTop: "1.8rem" }}>
        <span className="name">Ana Carolina</span>
        <span className="name">Eduardo</span>
        <span className="name">Iasmin</span>
        <span className="name">Luiz Henrique</span>
      </motion.div>
    </Wrap>
  );
}

export const slides = [Cover, Context, Synopsis, Thesis, Elements, Noise, Language, Impact, Conclusion, Thanks];
export const slideMeta = [
  "Capa", "Contexto", "Enredo", "Tese", "Elementos", "Ruídos", "Linguagem", "Impacto", "Conclusão", "Obrigado",
];
