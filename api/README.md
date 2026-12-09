# API

A API FastAPI usa PostgreSQL 17. A documentação interativa está no [Swagger](http://localhost:8000/docs), e o contrato OpenAPI está em `/openapi.json`.

## Docker

```sh
docker compose up --build -d --wait api
```

O Compose inicia o PostgreSQL, instala as dependências da API e aplica as migrações e a carga inicial.

A carga inicial roda a cada inicialização da API. Se você excluir um exemplo original ou mudar seu link, o registro original pode ser importado novamente no próximo início.

## Rotas

| Método | Rota | Resposta de sucesso |
| --- | --- | --- |
| GET | `/api/health` | `200` com o estado da API |
| GET | `/api/recursos` | `200` com `itens`, `total`, `pagina` e `por_pagina` |
| GET | `/api/recursos/{id}` | `200` com os metadados do recurso |
| POST | `/api/recursos` | `201` com o recurso criado e o cabeçalho `Location` |
| PUT | `/api/recursos/{id}` | `200` com o recurso atualizado |
| DELETE | `/api/recursos/{id}` | `204` com corpo vazio |

O parâmetro `q` busca no título e na descrição sem distinguir maiúsculas de minúsculas. Combine-o com os filtros exatos `tema` e `formato`. A paginação começa em 1, retorna 5 itens por padrão e aceita até 50 itens por página.

`POST` e `PUT` recebem os mesmos oito campos obrigatórios. O `PUT` substitui todos os metadados e mantém o ID. Use idades inteiras, em anos, com `0 ≤ idade_min ≤ idade_max`. Use os valores do catálogo para `tema` e `formato`, como `agua` e `texto`, para que o recurso também apareça nos filtros da interface.

A API retorna `404` para recurso inexistente, `409` para link já cadastrado e `422` quando o corpo ou os parâmetros são inválidos.

## CRUD (exemplos)

Crie um recurso de demonstração:

```sh
base_url=http://localhost:8000/api
resource='{"titulo":"Guia de economia de água","descricao":"Material de demonstração sobre o uso consciente da água.","tema":"agua","formato":"texto","idade_min":10,"idade_max":14,"link":"https://example.org/guia-de-agua","licenca":"CC BY 4.0"}'

curl -i -fsS -X POST "$base_url/recursos" \
  -H 'Content-Type: application/json' -d "$resource"
```

Substitua `123` pelo ID retornado. A atualização usa o mesmo JSON com uma descrição revisada.

```sh
resource_id=123
curl -fsS "$base_url/recursos?q=guia&tema=agua&formato=texto"
curl -fsS "$base_url/recursos/$resource_id"

updated_resource=$(printf '%s' "$resource" | sed 's/Material de demonstração/Atividade de demonstração/')
curl -fsS -X PUT "$base_url/recursos/$resource_id" \
  -H 'Content-Type: application/json' -d "$updated_resource"

curl -i -fsS -X DELETE "$base_url/recursos/$resource_id"
```

## Testes

```sh
docker compose exec api python -m pytest -q -p no:cacheprovider
```