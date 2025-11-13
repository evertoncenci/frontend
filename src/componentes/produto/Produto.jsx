import { useState, useEffect } from "react";
import Alerta from "../Alerta";

function Produto() {

    const [editar, setEditar] = useState(false);
    const [objeto, setObjeto] = useState({
        "codigo": "",
        "nome": "",
        "descricao": "",
        "quantidade_estoque": "",
        "valor": "",
        "data_cadastro": ""
    })

    const editarObjeto = async codigo => {
        setEditar(true);
        setAlerta({ status: "", message: "" });
        await fetch(`http://localhost:3002/produtos/${codigo}`)
            .then(response => response.json())
            .then(json => setObjeto(json))
    }

    const novoObjeto = () => {
        setEditar(false);
        setAlerta({ status: "", message: "" });
        setObjeto({
            "codigo": 0,
            "nome": "",
            "descricao": "",
            "quantidade_estoque": "",
            "valor": "",
            "data_cadastro": new Date().toISOString().slice(0, 10)
        });
    }   
    
    const acaoCadastrar = async e => {
        e.preventDefault();
        const metodo = editar ? "PUT" : "POST";
        try {
            await fetch(`http://localhost:3002/produtos`, {
                method: metodo,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(objeto),
            }).then(response => response.json())
                .then(json => {
                    setAlerta({ status: json.status, message: json.message });
                    setObjeto(json.objeto);
                    if (!editar) {
                        setEditar(true);
                    }
                });
        } catch (err) {
            console.error(err.message);
        }
        recuperaProdutos();
    }    

    const handleChange = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        setObjeto({ ...objeto, [name]: value })
    }

    const [listaObjetos, setListaObjetos] = useState([]);
    const [alerta, setAlerta] = useState({ status: "", message: "" });

    // método que faz a consulta na API
    const recuperaProdutos = async () => {
        await fetch('http://localhost:3002/produtos')
            .then(response => response.json())
            .then(json => setListaObjetos(json))
    }

    const remover = async (objeto) => {
        if (window.confirm('Deseja remover este objeto?')) {
            try {
                await fetch(`http://localhost:3002/produtos/${objeto.codigo}`,
                    { method: 'DELETE' }
                ).then(response => response.json())
                    .then(json => setAlerta({ status: json.status, message: json.message }))
            } catch (err) {
                console.log('Erro: ' + err)
            }
            recuperaProdutos();
        }
    }

    // método que será executado na primeira inicialização
    useEffect(() => {
        recuperaProdutos();
    }, [])

    return (
        <div style={{ padding: '20px' }}>
            <h1>Produtos</h1>
            <Alerta alerta={alerta} />
            <button type="button" className="btn btn-primary"
                data-bs-toggle="modal" data-bs-target="#modalEdicao"
                onClick={()=> novoObjeto()}>
                Novo <i className="bi bi-file-earmark-plus"></i>
            </button>
            {listaObjetos.length === 0 && <h1>Nenhum registro encontrado</h1>}
            {listaObjetos.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th scope="col" style={{ textAlign: 'center' }}>Ações</th>
                                <th scope="col">Código</th>
                                <th scope="col">Nome</th>
                                <th scope="col">Descrição</th>
                                <th scope="col">Quantidade Estoque</th>
                                <th scope="col">Valor</th>
                                <th scope="col">Data Cadastro</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                listaObjetos.map(objeto => (
                                    <tr key={objeto.codigo}>
                                        <td align="center">
                                            <button className="btn btn-info"
                                                onClick={() => editarObjeto(objeto.codigo)}
                                                data-bs-toggle="modal" data-bs-target="#modalEdicao">
                                                <i className="bi bi-pencil-square"></i>
                                            </button>
                                            <button className="btn btn-danger"
                                                onClick={() => remover(objeto)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                        <td>{objeto.codigo}</td>
                                        <td>{objeto.nome}</td>
                                        <td>{objeto.descricao}</td>
                                        <td>{objeto.quantidade_estoque}</td>
                                        <td>{objeto.valor}</td>
                                        <td>{objeto.data_cadastro}</td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                </div>)}

            <div className="modal fade" id="modalEdicao" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h1 className="modal-title fs-5" id="exampleModalLabel">Edição do Produto</h1>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <form id="formulario" onSubmit={acaoCadastrar}>
                            <div className="modal-body">
                                <Alerta alerta={alerta} />
                                <div className="mb-3">
                                    <label htmlFor="campoCodigo"
                                        className="form-label">Código</label>
                                    <input type="number" className="form-control"
                                        id="campoCodigo" readOnly
                                        value={objeto.codigo}
                                        name="codigo"
                                        onChange={handleChange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="campoNome"
                                        className="form-label">Nome</label>
                                    <input type="text" className="form-control"
                                        id="campoNome" placeholder="Informe o nome" required
                                        value={objeto.nome}
                                        name="nome"
                                        onChange={handleChange}  />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="campoDescricao"
                                        className="form-label">Descrição do produto</label>
                                    <input type="text" className="form-control"
                                        id="campoDescricao" placeholder="Informe a descrição" required 
                                        value={objeto.descricao}
                                        name="descricao"
                                        onChange={handleChange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="campoEstoque"
                                        className="form-label">Quantidade em estoque</label>
                                    <input type="number" className="form-control"
                                        id="campoEstoque" placeholder="Informe o estoque" required 
                                        value={objeto.quantidade_estoque}
                                        name="quantidade_estoque"
                                        onChange={handleChange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="campoValor"
                                        className="form-label">Valor</label>
                                    <input type="number" className="form-control"
                                        id="campoValor" placeholder="Informe o preço" required
                                        value={objeto.valor}
                                        name="valor"
                                        onChange={handleChange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="campoData"
                                        className="form-label">Data de Cadastro</label>
                                    <input type="date" className="form-control"
                                        id="campoData" required
                                        value={objeto.data_cadastro}
                                        name="data_cadastro"
                                        onChange={handleChange} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary"
                                    data-bs-dismiss="modal">Fechar</button>
                                <button type="submit" className="btn btn-success">
                                    Salvar <i className="bi bi-floppy"></i>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default Produto;