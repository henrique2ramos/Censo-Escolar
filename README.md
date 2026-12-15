# Load Balancer com Nginx - Censo Escolar

## O que tem no repositório

- `dist/`: a aplicação já compilada (gerada com `npm run build`)
- `nginx.conf`: configuração principal do Nginx do balancer
- `default.conf`: define os 5 nós e o repasse do IP

## Como funciona

O cliente acessa o balancer na porta 8081. Ele recebe a requisição e manda para um dos cinco nós (web1 a web5), um de cada vez, em ordem. Cada nó é só um Nginx servindo a pasta `dist`. Os containers ficam numa mesma rede do Docker para se enxergarem pelo nome.

## Como executar

Precisa ter o Docker instalado. Os comandos abaixo devem ser rodados na pasta do projeto.

Primeiro, criei a rede:

```bash
docker network create lb-net
```

Depois subi os 5 nós, montando a pasta `dist` como volume:

```bash
for i in 1 2 3 4 5; do
  docker run -d --name web$i --network lb-net \
    -v "$(pwd)/dist:/usr/share/nginx/html:ro" \
    nginx:alpine
done
```

Por fim, o load balancer, com o `nginx.conf` e o `default.conf` do meu computador montados como volume:

```bash
docker run -d --name loadbalancer --network lb-net -p 8081:80 \
  -v "$(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro" \
  -v "$(pwd)/default.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:alpine
```

Usei a porta 8081 porque a 8080 já estava ocupada aqui. A aplicação abre em `http://localhost:8081`.

## Configuração

No `default.conf` o bloco `upstream` lista os 5 nós:

```nginx
upstream pweb2_nodes {
    server web1:80;
    server web2:80;
    server web3:80;
    server web4:80;
    server web5:80;
}
```


Dentro do `location /` usei o `proxy_pass` para mandar as requisições para esse grupo e os `proxy_set_header` para passar o IP de quem fez a requisição para os nós:

```nginx
proxy_set_header Host              $host;
proxy_set_header X-Real-IP         $remote_addr;
proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

Também adicionei o cabeçalho `X-Upstream-Addr` na resposta, só para conseguir ver qual nó atendeu cada requisição.

No `nginx.conf` deixei `worker_processes 1`. Com `auto`, o rodízio não aparecia nos testes, e depois descobri que cada worker do Nginx tem seu próprio contador do Round Robin.

## Testes

Para ver o Round Robin, fiz 10 requisições seguidas:

```bash
for i in $(seq 1 10); do curl -sI http://localhost:8081 | grep -i X-Upstream-Addr; done
```

Os endereços dos 5 nós se repetiram na mesma ordem:

```
X-Upstream-Addr: 172.20.0.2:80
X-Upstream-Addr: 172.20.0.3:80
X-Upstream-Addr: 172.20.0.4:80
X-Upstream-Addr: 172.20.0.5:80
X-Upstream-Addr: 172.20.0.6:80
X-Upstream-Addr: 172.20.0.2:80
...
```

[print do teste]

Para conferir o IP chegando nos nós, olhei o log de um deles:

```bash
docker logs web1
```

No final de cada linha aparece o IP de origem (como acessei da minha própria máquina, aparece o IP do gateway da rede do Docker).

[print do docker logs]

[print do docker ps com os 6 containers]

## Para encerrar

```bash
docker rm -f loadbalancer web1 web2 web3 web4 web5
docker network rm lb-net
```

## Problemas que tive

- A porta 8080 já estava em uso, então troquei para 8081.
- Na primeira tentativa os arquivos ainda estavam com o nome `.config`. Como não existiam como `nginx.conf` e `default.conf`, o Docker criou pastas com esses nomes e o container não subiu. Corrigi renomeando os arquivos e apagando as pastas.
- O Round Robin não aparecia, todas as requisições iam para o mesmo nó. Resolvi com `worker_processes 1`.
