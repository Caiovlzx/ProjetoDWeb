import React, { useEffect, useState } from 'react';

function App() {
  const [discentes, setDiscentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarDiscentes() {
      try {
        const resposta = await fetch('/api/discentes', {
          headers: { Accept: 'application/json' }
        });

        if (!resposta.ok) {
          const resultado = await resposta.json();
          throw new Error(resultado.error || 'Não foi possível carregar os discentes.');
        }

        setDiscentes(await resposta.json());
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarDiscentes();
  }, []);

  return (
    <main className="page">
      <header className="topbar">
        <a className="back-link" href="/secretaria">← Voltar à secretaria</a>
        <span className="badge">Aplicação React</span>
      </header>

      <section className="intro">
        <p className="eyebrow">CONTROLE DE ATENDIMENTO</p>
        <h1>Discentes cadastrados</h1>
        <p className="subtitle">Consulte os registros de discentes da secretaria.</p>
      </section>

      <section className="panel" aria-labelledby="list-title">
        <div className="panel-heading">
          <div>
            <h2 id="list-title">Lista de discentes</h2>
            {!carregando && !erro && (
              <p>{discentes.length} {discentes.length === 1 ? 'registro' : 'registros'}</p>
            )}
          </div>
          <span className="table-label">TABELA · DISCENTES</span>
        </div>

        {carregando ? (
          <p className="message" role="status">Carregando discentes...</p>
        ) : erro ? (
          <p className="message error" role="alert">{erro}</p>
        ) : discentes.length === 0 ? (
          <p className="message">Nenhum discente cadastrado.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Matrícula</th>
                  <th scope="col">E-mail</th>
                  <th scope="col">Curso</th>
                  <th scope="col">Idade</th>
                </tr>
              </thead>
              <tbody>
                {discentes.map((discente) => (
                  <tr key={discente.id}>
                    <td className="student-name">{discente.nome}</td>
                    <td>{discente.matricula}</td>
                    <td>{discente.email}</td>
                    <td>{discente.curso}</td>
                    <td>{discente.idade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer>Dados carregados diretamente do banco de dados da aplicação.</footer>
    </main>
  );
}

export default App;
