import { useState } from 'react';
import { Button, Col, Container, Form, Modal, Row, Table } from 'react-bootstrap';
import instituicoesEnsino from '../datasets/censoescolar';
import UFS from '../datasets/estados';

const InstituicaoEnsino = () => {
  const [instituicaoEnsino, setInstituicaoEnsino] = useState({
    codigo: '',
    nome: '',
    uf: '',
    municipio: '',
    regiao: ''
  });

  const [municipios, setMunicipios] = useState([]);
  const [show, setShow] = useState(false);

  const handleShow = () => {
    setShow(!show);
  };

  const handleChange = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setInstituicaoEnsino({ ...instituicaoEnsino, [name]: value });
  };

  const handleChangeUF = (event) => {
    const value = event.target.value;
    const estado = UFS.find(uf => uf.nome === value);
    
    setInstituicaoEnsino({ 
      ...instituicaoEnsino, 
      uf: value,
      municipio: '',
      regiao: estado ? estado.regiao : ''
    });

    const municipiosSelecionados = estado ? estado.cidades : [];
    setMunicipios(municipiosSelecionados);
  };

  const handleChangeMunicipio = (event) => {
    const value = event.target.value;
    setInstituicaoEnsino({ ...instituicaoEnsino, municipio: value });
  };

  return (
    <Container className="mt-2">
      <Row>
        <Col sm={8}>Buscar</Col>
        <Col sm={4}>
          <Button variant="primary" style={{ float: 'right' }} onClick={handleShow}>
            +
          </Button>
        </Col>
      </Row>

      <Row className="mt-2">
        <Col>
          <Table striped bordered hover size="sm">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>UF</th>
                <th>Município</th>
                <th>Região</th>
                <th>Mat. Básico</th>
                <th>Mat. Profissional</th>
                <th>Mat. EJA</th>
                <th>Mat. Especial</th>
              </tr>
            </thead>
            <tbody>
              {instituicoesEnsino.map((instituicao, i) => {
                return (
                  <tr key={i}>
                    <td>{instituicao.codigo}</td>
                    <td>{instituicao.nome}</td>
                    <td>{instituicao.no_uf}</td>
                    <td>{instituicao.no_municipio}</td>
                    <td>{instituicao.no_regiao}</td>
                    <td>{instituicao.qt_mat_bas}</td>
                    <td>{instituicao.qt_mat_prof}</td>
                    <td>{instituicao.qt_mat_eja}</td>
                    <td>{instituicao.qt_mat_esp}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Col>
      </Row>

      <Modal show={show} onHide={handleShow}>
        <Modal.Header closeButton>
          <Modal.Title>Instituição de Ensino</Modal.Title>
        </Modal.Header>
        <Form>
          <Modal.Body>
            <Row>
              <Col sm={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Código</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Código"
                    name="codigo"
                    value={instituicaoEnsino.codigo}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col sm={9}>
                <Form.Group className="mb-3">
                  <Form.Label>Nome</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Nome"
                    name="nome"
                    value={instituicaoEnsino.nome}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>UF</Form.Label>
                  <Form.Select name="uf" value={instituicaoEnsino.uf} onChange={handleChangeUF}>
                    <option value="">-</option>
                    {UFS.map((estado, i) => {
                      return (
                        <option key={i} value={estado.nome}>
                          {estado.nome}
                        </option>
                      );
                    })}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Município</Form.Label>
                  <Form.Select 
                    name="municipio" 
                    value={instituicaoEnsino.municipio} 
                    onChange={handleChangeMunicipio}
                  >
                    <option value="">-</option>
                    {municipios.map((municipio, i) => {
                      return (
                        <option key={i} value={municipio}>
                          {municipio}
                        </option>
                      );
                    })}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col>
                <Form.Group className="mb-3">
                  <Form.Label>Região</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Região"
                    name="regiao"
                    value={instituicaoEnsino.regiao}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleShow}>
              Fechar
            </Button>
            <Button variant="danger">
              Apagar
            </Button>
            <Button variant="primary" onClick={handleShow}>
              Salvar
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default InstituicaoEnsino;