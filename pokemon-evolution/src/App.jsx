
import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import "./Dropdowns.css";

const regioes = {
  kanto: [1, 151],
  johto: [152, 251],
  hoenn: [252, 386],
  sinnoh: [387, 493],
  unova: [494, 649],
  kalos: [650, 721],
  alola: [722, 809],
  galar: [810, 898],
  hisui: [899, 905],
  paldea: [906, 1025],
};

const coresTipos = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD"
};

const geracoes = {
  "1": [1, 151],
  "2": [152, 251],
  "3": [252, 386],
  "4": [387, 493],
  "5": [494, 649],
  "6": [650, 721],
  "7": [722, 809],
  "8": [810, 905],
  "9": [906, 1025],
};

const tipos = [
  "all", "grass", "fire", "water", "bug",
  "normal", "poison", "electric", "ground",
  "fairy", "fighting", "psychic", "rock",
  "ghost", "ice", "dragon", "dark", "steel", "flying"
];

const nomesStats = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Ataque Especial",
  "special-defense": "Defesa Especial",
  speed: "Velocidade",
};


function CustomSelect({ label, value, onChange, options }) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef(null);
  const opcaoSelecionada = options.find((opcao) => opcao.value === value);

  useEffect(() => {
    if (!aberto) return;

    function fecharAoClicarFora(event) {
      if (!containerRef.current?.contains(event.target)) {
        setAberto(false);
      }
    }

    function fecharComEscape(event) {
      if (event.key === "Escape") setAberto(false);
    }

    document.addEventListener("mousedown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);

    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [aberto]);

  return (
    <div
      className={`filter-field custom-select ${aberto ? "is-open" : ""}`}
      ref={containerRef}
    >
      <label>{label}</label>

      <button
        type="button"
        className="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        onClick={() => setAberto((estado) => !estado)}
      >
        <span className="custom-select-current">
          {opcaoSelecionada?.color && (
            <span
              className="custom-select-dot"
              style={{ backgroundColor: opcaoSelecionada.color }}
            />
          )}
          {opcaoSelecionada?.label}
        </span>
        <span className={`custom-select-arrow ${aberto ? "rotated" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {aberto && (
        <div className="custom-select-menu" role="listbox" aria-label={label}>
          {options.map((opcao) => (
            <button
              type="button"
              role="option"
              aria-selected={value === opcao.value}
              key={opcao.value}
              className={`custom-select-option ${value === opcao.value ? "selected" : ""
                }`}
              onClick={() => {
                onChange(opcao.value);
                setAberto(false);
              }}
            >
              {opcao.color && (
                <span
                  className="custom-select-dot"
                  style={{ backgroundColor: opcao.color }}
                />
              )}
              <span>{opcao.label}</span>
              {value === opcao.value && (
                <span className="custom-select-check">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const [listaPokemon, setListaPokemon] = useState([]);
  const [pokemon, setPokemon] = useState([]);
  const [formasEspeciais, setFormasEspeciais] = useState([]);

  const [pesquisa, setPesquisa] = useState("");
  const [tipo, setTipo] = useState("all");
  const [regiao, setRegiao] = useState("all");
  const [geracao, setGeracao] = useState("all");
  const [numeroInicial, setNumeroInicial] = useState("");
  const [numeroFinal, setNumeroFinal] = useState("");
  const [ordem, setOrdem] = useState("asc");

  const [pagina, setPagina] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingPagina, setLoadingPagina] = useState(false);
  const [carregandoTipo, setCarregandoTipo] = useState(false);
  const [idsTipo, setIdsTipo] = useState(null);

  const [selecionado, setSelecionado] = useState(null);
  const [mostrarShiny, setMostrarShiny] = useState(false);
  const [todosShiny, setTodosShiny] = useState(false);
  const [dadosExtras, setDadosExtras] = useState(null);
  const [carregandoExtras, setCarregandoExtras] = useState(false);

  const porPagina = 24;
  const cachePokemon = useRef(new Map());

  // Busca somente a lista de nomes e URLs
  useEffect(() => {
    async function buscarLista() {
      try {
        const response = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=2000"
        );

        if (!response.ok) throw new Error("Erro ao buscar lista");

        const data = await response.json();

        const lista = data.results.map((poke) => {
          const id = Number(
            poke.url.match(/\/pokemon\/(\d+)\/?$/)?.[1]
          );

          return {
            name: poke.name,
            url: poke.url,
            id,
          };
        });

        setListaPokemon(lista);
      } catch (error) {
        console.error("Erro ao buscar Pokémon:", error);
      } finally {
        setLoading(false);
      }
    }

    buscarLista();
  }, []);

  // Busca as formas especiais do Pokémon selecionado
useEffect(() => {
  if (!selecionado || listaPokemon.length === 0) {
    setFormasEspeciais([]);
    return;
  }

  let nomeBase = selecionado.name;

  // Identifica as formas alternativas do Deoxys
  const formasDeoxys = [
    "deoxys",
    "deoxys-attack",
    "deoxys-defense",
    "deoxys-speed"
  ];

  if (formasDeoxys.includes(nomeBase)) {
    nomeBase = "deoxys";
  } else {
    // Remove o sufixo de Mega ou Forma Primitiva
    nomeBase = nomeBase
      .replace(/-mega(-[xy])?$/, "")
      .replace(/-primal$/, "");
  }

  const nomesEspeciais = listaPokemon.filter((p) => {
    const ehMega = p.name.startsWith(`${nomeBase}-mega`);
    const ehPrimal = p.name.startsWith(`${nomeBase}-primal`);
    const ehFormaDeoxys =
      nomeBase === "deoxys" &&
      formasDeoxys.includes(p.name) &&
      p.name !== "deoxys";

    return (
      p.name !== selecionado.name &&
      (ehMega || ehPrimal || ehFormaDeoxys)
    );
  });

  let cancelado = false;

  async function carregarFormas() {
    try {
      const formas = await Promise.all(
        nomesEspeciais.map((p) => buscarDetalhe(p.url))
      );

      if (!cancelado) {
        setFormasEspeciais(formas);
      }
    } catch (erro) {
      console.error("Erro ao carregar formas especiais:", erro);

      if (!cancelado) {
        setFormasEspeciais([]);
      }
    }
  }

  carregarFormas();

  return () => {
    cancelado = true;
  };
}, [selecionado, listaPokemon]);

  // Busca os detalhes de um Pokémon e reutiliza dados já consultados
  async function buscarDetalhe(url) {
    if (cachePokemon.current.has(url)) {
      return cachePokemon.current.get(url);
    }

    const requisicao = fetch(url).then(async (response) => {
      if (!response.ok) {
        throw new Error("Não foi possível carregar o Pokémon");
      }

      return response.json();
    });

    cachePokemon.current.set(url, requisicao);

    try {
      const dados = await requisicao;
      cachePokemon.current.set(url, dados);
      return dados;
    } catch (error) {
      cachePokemon.current.delete(url);
      throw error;
    }
  }

  // Busca os Pokémon que pertencem ao tipo escolhido
  useEffect(() => {
    let cancelado = false;

    async function buscarTipo() {
      if (tipo === "all") {
        setIdsTipo(null);
        setCarregandoTipo(false);
        return;
      }

      setCarregandoTipo(true);
      setIdsTipo(null);

      try {
        const response = await fetch(
          `https://pokeapi.co/api/v2/type/${tipo}`
        );

        if (!response.ok) throw new Error("Erro ao buscar tipo");

        const data = await response.json();

        const ids = data.pokemon.map((item) => {
          return Number(
            item.pokemon.url.match(/\/pokemon\/(\d+)\/?$/)?.[1]
          );
        });

        if (!cancelado) {
          setIdsTipo(new Set(ids));
        }
      } catch (error) {
        console.error("Erro ao buscar tipo:", error);
        if (!cancelado) setIdsTipo(new Set());
      } finally {
        if (!cancelado) setCarregandoTipo(false);
      }
    }

    buscarTipo();

    return () => {
      cancelado = true;
    };
  }, [tipo]);

  // Aplica todos os filtros antes de buscar os detalhes
  const filtrados = useMemo(() => {
    let resultado = listaPokemon.filter((poke) => {
      const nome = poke.name.toLowerCase();
      const busca = pesquisa.toLowerCase().trim();

      const correspondePesquisa =
        nome.includes(busca) ||
        String(poke.id).includes(busca);

      const correspondeNumero =
        (!numeroInicial || poke.id >= Number(numeroInicial)) &&
        (!numeroFinal || poke.id <= Number(numeroFinal));

      const correspondeRegiao =
        regiao === "all" ||
        (
          poke.id >= regioes[regiao][0] &&
          poke.id <= regioes[regiao][1]
        );

      const correspondeGeracao =
        geracao === "all" ||
        (
          poke.id >= geracoes[geracao][0] &&
          poke.id <= geracoes[geracao][1]
        );

      const correspondeTipo =
        tipo === "all" ||
        (idsTipo !== null && idsTipo.has(poke.id));

      return (
        correspondePesquisa &&
        correspondeNumero &&
        correspondeRegiao &&
        correspondeGeracao &&
        correspondeTipo
      );
    });

    resultado.sort((a, b) => {
      if (ordem === "desc") return b.id - a.id;
      if (ordem === "name") return a.name.localeCompare(b.name);
      if (ordem === "name-desc") return b.name.localeCompare(a.name);
      return a.id - b.id;
    });

    return resultado;
  }, [
    listaPokemon,
    pesquisa,
    numeroInicial,
    numeroFinal,
    regiao,
    geracao,
    tipo,
    idsTipo,
    ordem,
  ]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(filtrados.length / porPagina)
  );

  const pokemonDaPagina = useMemo(() => {
    const inicio = (pagina - 1) * porPagina;
    return filtrados.slice(inicio, inicio + porPagina);
  }, [filtrados, pagina]);

  // Volta para a primeira página quando algum filtro muda
  useEffect(() => {
    setPagina(1);
  }, [
    pesquisa,
    tipo,
    regiao,
    geracao,
    numeroInicial,
    numeroFinal,
    ordem,
  ]);

  // Carrega apenas os detalhes dos Pokémon da página atual
  useEffect(() => {
    let cancelado = false;

    async function carregarPagina() {
      if (!pokemonDaPagina.length) {
        setPokemon([]);
        setLoadingPagina(false);
        return;
      }

      setLoadingPagina(true);

      try {
        const detalhes = await Promise.all(
          pokemonDaPagina.map((poke) => buscarDetalhe(poke.url))
        );

        if (!cancelado) {
          setPokemon(detalhes);
        }
      } catch (error) {
        console.error("Erro ao carregar página:", error);
      } finally {
        if (!cancelado) {
          setLoadingPagina(false);
        }
      }
    }

    carregarPagina();

    return () => {
      cancelado = true;
    };
  }, [pokemonDaPagina]);

  // Busca a linha evolutiva do Pokémon selecionado
  useEffect(() => {
    if (!selecionado) {
      setDadosExtras(null);
      return;
    }

    let cancelado = false;

    async function buscarDadosExtras() {
      setCarregandoExtras(true);
      setDadosExtras(null);

      try {
        const respostaEspecie = await fetch(selecionado.species.url);

        if (!respostaEspecie.ok) {
          throw new Error("Erro ao buscar espécie");
        }

        const especie = await respostaEspecie.json();

        const respostaEvolucao = await fetch(
          especie.evolution_chain.url
        );

        if (!respostaEvolucao.ok) {
          throw new Error("Erro ao buscar evolução");
        }

        const evolucao = await respostaEvolucao.json();

        function percorrerCadeia(node, lista = []) {
          lista.push(node);

          node.evolves_to.forEach((proximo) => {
            percorrerCadeia(proximo, lista);
          });

          return lista;
        }

        const cadeia = percorrerCadeia(evolucao.chain);

        const imagens = await Promise.all(
          cadeia.map(async (node) => {
            try {
              const dados = await buscarDetalhe(
                `https://pokeapi.co/api/v2/pokemon/${node.species.name}`
              );

              return {
                nome: node.species.name,
                id: dados.id,
                imagem:
                  dados.sprites.other?.["official-artwork"]?.front_default ||
                  dados.sprites.front_default,
              };
            } catch {
              return {
                nome: node.species.name,
                id: null,
                imagem: null,
              };
            }
          })
        );

        if (!cancelado) {
          setDadosExtras({
            especie,
            cadeia: evolucao.chain,
            imagens,
          });
        }
      } catch (error) {
        console.error("Erro ao buscar informações extras:", error);
      } finally {
        if (!cancelado) {
          setCarregandoExtras(false);
        }
      }
    }

    buscarDadosExtras();

    return () => {
      cancelado = true;
    };
  }, [selecionado]);

  function formatarNumero(id) {
    return `#${String(id).padStart(3, "0")}`;
  }

  function formatarNome(nome) {
    return nome
      .split("-")
      .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
      .join(" ");
  }

  function obterImagem(pokemon, shiny = todosShiny) {
    return shiny
      ? pokemon.sprites?.other?.["official-artwork"]?.front_shiny ||
      pokemon.sprites?.front_shiny ||
      pokemon.sprites?.other?.["official-artwork"]?.front_default
      : pokemon.sprites?.other?.["official-artwork"]?.front_default ||
      pokemon.sprites?.front_default;
  }

  function obterTotalStats(stats) {
    return stats.reduce(
      (total, stat) => total + stat.base_stat,
      0
    );
  }

  function obterCondicao(evolucao) {
    if (!evolucao || evolucao.length === 0) return "";

    const detalhe = evolucao[0];
    const condicoes = [];

    if (detalhe.min_level) {
      condicoes.push(`Nível ${detalhe.min_level}`);
    }

    if (detalhe.item?.name) {
      condicoes.push(`Item: ${formatarNome(detalhe.item.name)}`);
    }

    if (detalhe.trigger?.name === "trade") {
      condicoes.push("Troca");
    }

    if (detalhe.trigger?.name === "use-item" && !detalhe.item) {
      condicoes.push("Usar item");
    }

    if (detalhe.min_happiness) {
      condicoes.push(`Felicidade: ${detalhe.min_happiness}`);
    }

    if (detalhe.time_of_day) {
      condicoes.push(
        detalhe.time_of_day === "day"
          ? "Durante o dia"
          : "Durante a noite"
      );
    }

    if (detalhe.known_move?.name) {
      condicoes.push(
        `Conhecer ${formatarNome(detalhe.known_move.name)}`
      );
    }

    if (detalhe.location?.name) {
      condicoes.push(
        `Local: ${formatarNome(detalhe.location.name)}`
      );
    }

    return condicoes.length
      ? condicoes.join(" • ")
      : "Condição especial";
  }

  function obterDadosEvolucao(nome) {
    return dadosExtras?.imagens?.find(
      (item) => item.nome === nome
    );
  }

  // Permite abrir uma evolução mesmo que ela não esteja na página atual
  async function abrirEvolucao(nome) {
    try {
      const dados = await buscarDetalhe(
        `https://pokeapi.co/api/v2/pokemon/${nome}`
      );

      setSelecionado(dados);
      setMostrarShiny(false);
    } catch (error) {
      console.error("Erro ao abrir evolução:", error);
    }
  }

  function renderizarEvolucao(node) {
    const atual = node.species.name === selecionado?.name;
    const dados = obterDadosEvolucao(node.species.name);

    return (
      <div className="evolution-node" key={node.species.name}>
        <button
          type="button"
          className={`evolution-pokemon ${atual ? "current" : ""}`}
          onClick={() => abrirEvolucao(node.species.name)}
          title={`Ver ${formatarNome(node.species.name)}`}
        >
          {dados?.imagem ? (
            <img src={dados.imagem} alt={node.species.name} />
          ) : (
            <div className="evolution-placeholder">?</div>
          )}

          <strong>{formatarNome(node.species.name)}</strong>

          {dados?.id && (
            <span>{formatarNumero(dados.id)}</span>
          )}

          {atual && <small>Pokémon atual</small>}
        </button>

        {node.evolves_to.length > 0 && (
          <div className="evolution-branches">
            {node.evolves_to.map((proximo) => (
              <div
                className="evolution-branch"
                key={proximo.species.name}
              >
                <div className="evolution-condition">
                  <span>↓</span>
                  <small>
                    {obterCondicao(proximo.evolution_details)}
                  </small>
                </div>

                {renderizarEvolucao(proximo)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function limparFiltros() {
    setPesquisa("");
    setTipo("all");
    setRegiao("all");
    setGeracao("all");
    setNumeroInicial("");
    setNumeroFinal("");
    setOrdem("asc");
    setPagina(1);
  }

  return (
    <main className="pokedex">
      <header className="header">
        <div className="logo">
          <span className="pokeball">◉</span>
          <h1>Pokédex</h1>
        </div>

        <p>Explore o mundo Pokémon</p>
      </header>

      {/* FILTROS */}
      <section className="filter-panel">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Pesquisar por nome ou número..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
        </div>

        <div className="filter-grid">
          <CustomSelect
            label="Região"
            value={regiao}
            onChange={setRegiao}
            options={[
              { value: "all", label: "Todas as regiões" },
              ...Object.keys(regioes).map((r) => ({
                value: r,
                label: r.charAt(0).toUpperCase() + r.slice(1),
              })),
            ]}
          />

          <CustomSelect
            label="Geração"
            value={geracao}
            onChange={setGeracao}
            options={[
              { value: "all", label: "Todas as gerações" },
              ...Object.keys(geracoes).map((g) => ({
                value: g,
                label: `${g}ª geração`,
              })),
            ]}
          />

          <CustomSelect
            label="Tipo"
            value={tipo}
            onChange={setTipo}
            options={tipos.map((t) => ({
              value: t,
              label: t === "all"
                ? "Todos os tipos"
                : t.charAt(0).toUpperCase() + t.slice(1),
              color: coresTipos[t],
            }))}
          />

          <CustomSelect
            label="Ordenar por"
            value={ordem}
            onChange={setOrdem}
            options={[
              { value: "asc", label: "Número crescente" },
              { value: "desc", label: "Número decrescente" },
              { value: "name", label: "Nome A-Z" },
              { value: "name-desc", label: "Nome Z-A" },
            ]}
          />

          <div className="filter-field">
            <label>Número inicial</label>
            <input
              type="number"
              min="1"
              placeholder="Ex: 1"
              value={numeroInicial}
              onChange={(e) => setNumeroInicial(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>Número final</label>
            <input
              type="number"
              min="1"
              placeholder="Ex: 151"
              value={numeroFinal}
              onChange={(e) => setNumeroFinal(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-footer">
          <span>
            {filtrados.length} Pokémon encontrados
          </span>
          <button
            className={`shiny-filter-button ${todosShiny ? "active" : ""}`}
            onClick={() => setTodosShiny(!todosShiny)}
          >
            {todosShiny ? "Desativar Shiny" : "Todos Shiny"}
          </button>
          <button
            type="button"
            className="clear-filters"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>
        </div>
      </section>

      {/* LISTA */}
      {loading ? (
        <h2 className="loading">Carregando Pokédex...</h2>
      ) : carregandoTipo || loadingPagina ? (
        <h2 className="loading">Carregando Pokémon...</h2>
      ) : filtrados.length === 0 ? (
        <p className="not-found">
          Nenhum Pokémon encontrado!
        </p>
      ) : (
        <>
          <section className="pokemon-grid">
            {pokemon.map((poke) => (
              <article
                className={`pokemon-card ${poke.types[0]?.type.name}`}
                key={poke.id}
                onClick={() => {
                  setSelecionado(poke);
                  setMostrarShiny(false);
                }}
              >
                <span className="pokemon-number">
                  {formatarNumero(poke.id)}
                </span>

                <img
                  src={obterImagem(poke)}
                  alt={poke.name}
                  loading="lazy"
                />

                <h2>{formatarNome(poke.name)}</h2>

                <div className="types">
                  {poke.types.map((t) => (
                    <span key={t.type.name}>
                      {formatarNome(t.type.name)}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </section>

          {/* PAGINAÇÃO */}
          <div className="pagination">
            <button
              type="button"
              disabled={pagina === 1}
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
            >
              ← Anterior
            </button>

            <span>
              Página {pagina} de {totalPaginas}
            </span>

            <button
              type="button"
              disabled={pagina >= totalPaginas}
              onClick={() =>
                setPagina((p) => Math.min(totalPaginas, p + 1))
              }
            >
              Próxima →
            </button>
          </div>
        </>
      )}

      {/* POPUP */}
      {selecionado && (
        <div
          className="modal-overlay"
          onClick={() => setSelecionado(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setSelecionado(null)}
            >
              ×
            </button>

            <div className="modal-header">
              <div>
                <span className="modal-number">
                  {formatarNumero(selecionado.id)}
                </span>

                <h2>{formatarNome(selecionado.name)}</h2>

                <div className="types">
                  {selecionado.types.map((t) => {
                    const nomeTipo = t.type.name;

                    return (
                      <span
                        key={nomeTipo}
                        className="pokemon-type"
                        style={{
                          backgroundColor: coresTipos[nomeTipo] || "#777",
                          color: "#fff"
                        }}
                      >
                        {formatarNome(nomeTipo)}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="modal-image-area">
                <img
                  key={`${selecionado.id}-${mostrarShiny}`}
                  className="pokemon-modal-image"
                  src={obterImagem(selecionado, mostrarShiny)}
                  alt={selecionado.name}
                />

                <button
                  className={`shiny-button ${mostrarShiny ? "active" : ""}`}
                  onClick={() => setMostrarShiny(!mostrarShiny)}
                >
                  {mostrarShiny ? "✨ Ver Normal" : "⭐ Ver Shiny"}
                </button>
              </div>
            </div>

            <section className="modal-section">
              <h3>Informações gerais</h3>

              <div className="basic-info-grid">
                <div className="info-box">
                  <span>Altura</span>
                  <strong>
                    {(selecionado.height / 10).toFixed(1)} m
                  </strong>
                </div>

                <div className="info-box">
                  <span>Peso</span>
                  <strong>
                    {(selecionado.weight / 10).toFixed(1)} kg
                  </strong>
                </div>

                <div className="info-box">
                  <span>Experiência base</span>
                  <strong>
                    {selecionado.base_experience ?? "—"}
                  </strong>
                </div>

                <div className="info-box">
                  <span>Ordem na Pokédex</span>
                  <strong>{selecionado.order}</strong>
                </div>
              </div>
            </section>

            <section className="modal-section">
              <div className="section-title-row">
                <h3>Status base</h3>

                <strong className="total-stats">
                  Total: {obterTotalStats(selecionado.stats)}
                </strong>
              </div>

              <div className="stats-list">
                {selecionado.stats.map((stat) => {
                  const porcentagem = Math.min(
                    (stat.base_stat / 255) * 100,
                    100
                  );

                  return (
                    <div className="stat-row" key={stat.stat.name}>
                      <span className="stat-name">
                        {nomesStats[stat.stat.name] || stat.stat.name}
                      </span>

                      <strong>{stat.base_stat}</strong>

                      <div className="stat-bar">
                        <div
                          className="stat-fill"
                          style={{ width: `${porcentagem}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="modal-section">
              <h3>Habilidades</h3>

              <div className="abilities-list">
                {selecionado.abilities.map((item) => (
                  <div
                    className={`ability-card ${item.is_hidden ? "hidden-ability" : ""}`}
                    key={item.ability.name}
                  >
                    <div>
                      <strong>
                        {formatarNome(item.ability.name)}
                      </strong>

                      <span>
                        {item.is_hidden
                          ? "Habilidade oculta"
                          : "Habilidade normal"}
                      </span>
                    </div>

                    {item.is_hidden && (
                      <span className="hidden-badge">HIDDEN</span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {formasEspeciais.length > 0 && (
              <div className="modal-section">
                <h3 className="section-title">
                  Formas especiais
                </h3>

                <div className="evolution-tree">
                  {formasEspeciais.map((forma) => (
                    <button
                      key={forma.id}
                      className="evolution-pokemon"
                      onClick={() => {
                        setSelecionado(forma);
                        setMostrarShiny(false);
                      }}
                    >
                      <img
                        src={obterImagem(forma)}
                        alt={forma.name}
                      />

                      <span>
                        {formatarNome(forma.name)}
                      </span>

                      <small>
                        {forma.name.includes("-mega")
                          ? "Megaevolução"
                          : forma.name.includes("-primal")
                            ? "Forma Primitiva"
                            : forma.name === "deoxys-attack"
                              ? "Forma Ataque"
                              : forma.name === "deoxys-defense"
                                ? "Forma Defesa"
                                : forma.name === "deoxys-speed"
                                  ? "Forma Velocidade"
                                  : "Forma Especial"}
                      </small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <section className="modal-section">
              <h3>Linha evolutiva</h3>

              {carregandoExtras ? (
                <p className="extra-loading">
                  Carregando cadeia evolutiva...
                </p>
              ) : dadosExtras ? (
                <div className="evolution-tree">
                  {renderizarEvolucao(dadosExtras.cadeia)}
                </div>
              ) : (
                <p className="extra-loading">
                  Não foi possível carregar a linha evolutiva.
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;

