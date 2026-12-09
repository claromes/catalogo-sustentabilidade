# Catálogo de recursos educacionais sobre sustentabilidade

O catálogo reúne materiais educacionais sobre sustentabilidade. Na interface, você pode combinar palavra-chave, tema e formato, navegar pelas páginas e abrir cada recurso para consultar a faixa etária, a licença e o link original.

A pasta `api/` contém a API FastAPI, as migrações Alembic e a carga inicial. A pasta `ui/` contém o front-end React com React Router e componentes do Design System gov.br. Os dados ficam em PostgreSQL 17.

## Docker

### Pré-requisito

- Docker com Compose v2 ou superior

```sh
git clone git@github.com:claromes/catalogo-sustentabilidade.git
cd catalogo-sustentabilidade
docker compose up --build -d --wait
```

Abra o [catálogo](http://localhost:5173) ou a [documentação interativa da API](http://localhost:8000/docs).

Na primeira execução, o Docker baixa as imagens e instala as dependências de Python e Node. A API aguarda o PostgreSQL, aplica as migrações e importa os 10 recursos de exemplo. A importação pode ser repetida sem duplicar links.

O Compose já fornece valores locais de desenvolvimento. Para personalizá-los, copie `.env.example` para `.env`. Se uma porta estiver ocupada, defina `UI_PORT`, `API_PORT` ou `POSTGRES_PORT` no `.env` e execute o comando de inicialização novamente.

## API

O [README da API](api/README.md) documenta todas as rotas e traz exemplos.

### GET (exemplo)

| Rota | Resultado |
| --- | --- |
| `/api/health` | Estado da API |
| `/api/recursos` | Lista paginada em `itens`, com `total`, `pagina` e `por_pagina` |
| `/api/recursos/{id}` | Metadados do recurso identificado por um inteiro positivo |

A busca `q` procura no título e na descrição, sem distinguir maiúsculas de minúsculas. Os filtros `tema` e `formato` aceitam os valores exatos da API. A paginação começa em 1 e retorna 5 itens por padrão, com limite de 50 por página.

```sh
curl -fsS 'http://localhost:8000/api/recursos?q=economizar&tema=agua&formato=video'
curl -fsS 'http://localhost:8000/api/recursos?pagina=2&por_pagina=5'
curl -fsS 'http://localhost:8000/api/recursos/1'
```

Uma busca sem correspondências retorna HTTP 200 com lista vazia. Um ID positivo inexistente retorna 404. Um ID inválido ou uma paginação fora dos limites aceitos retorna 422.

## Desenvolvimento

Edite os arquivos no mesmo clone em que você executou `docker compose up`. Alterações em `ui/src/` e `api/app/` têm recarga automática. Se tiver mais de uma cópia do projeto, rode `docker compose ls` para conferir o caminho do Compose que está em execução.

Ao alterar dependências, execute o comando de inicialização com `--build` novamente. Para aplicar uma nova migração durante o desenvolvimento, execute `docker compose exec api alembic upgrade head`.

Para repetir a carga de exemplo após a migração, execute `docker compose exec api python -m app.seed_resources seed/resources.json`. O comando informa quantos registros foram inseridos.

Para conferir o estado dos serviços, acompanhar os logs ou encerrar o ambiente preservando os dados do PostgreSQL:

```sh
docker compose ps
docker compose logs -f api ui
docker compose down
```

## Teste

Com os serviços em execução, rode as suítes dentro dos containers:

```sh
docker compose exec api python -m pytest -q -p no:cacheprovider
docker compose exec ui npm test
```
