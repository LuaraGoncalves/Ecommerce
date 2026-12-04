# Cera & Tela (SellNow)

Loja virtual de velas, aromatizadores e kits de autocuidado. Projeto de e-commerce em camadas com Spring Boot, React, PostgreSQL, Redis e RabbitMQ.

## Funcionalidades

Loja (cliente):

- Vitrine com busca, filtro por categoria e faixa de preço, ordenação e paginação.
- Página de detalhe do produto com escolha de quantidade.
- Carrinho: adicionar, alterar quantidade (respeitando o estoque) e remover itens.
- Checkout com pagamento simulado; o estoque só é baixado quando o pagamento é aprovado.
- "Meus pedidos" com histórico e status de cada compra.
- Cadastro, login e volta automática para a página onde a pessoa estava.

Painel administrativo (`/admin`, apenas `ROLE_ADMIN`):

- Indicadores: faturamento, total de pedidos, pedidos aguardando envio e produtos com estoque baixo.
- Produtos: criar, editar, ocultar/reativar.
- Categorias: criar e editar.
- Pedidos: listar todos, filtrar por status e mudar o status (Pago → Enviado → Entregue). Cancelar um pedido devolve os itens ao estoque.

## Endpoints principais

| Método | Rota | Acesso |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | público (retorna `token`, `username`, `roles`) |
| GET | `/api/products`, `/api/products/{id}`, `/api/categories` | público |
| POST/PUT/DELETE | `/api/products/**`, POST/PUT `/api/categories/**` | admin |
| GET | `/api/cart` | logado |
| POST | `/api/cart/items` | logado |
| PUT/DELETE | `/api/cart/items/{itemId}` | logado |
| POST | `/api/orders/checkout` | logado |
| GET | `/api/orders/me` | logado |
| GET | `/api/orders` | admin |
| PATCH | `/api/orders/{id}/status` | admin |

## Arquitetura

- `controller`: recebe as requisições HTTP e chama os services.
- `service`: concentra as regras de negócio, como estoque, carrinho, checkout e autenticação.
- `repository`: conversa com o banco usando Spring Data JPA.
- `dto`: define os dados que entram e saem da API.
- `mapper`: transforma entidades em respostas da API.
- `payment`: guarda a estratégia de pagamento simulado.
- `event`: publica eventos de domínio para o RabbitMQ.
- `config`: configura Swagger, cache, RabbitMQ e dados iniciais.

## Rodar localmente

Backend:

```bash
cd backend
mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Se a API estiver em outra porta, defina `API_URL` antes de rodar o frontend (ex.: `API_URL=http://localhost:8081`).

Testes do backend:

```bash
cd backend
mvn test
```

Docker:

```bash
docker compose up --build
```

URLs:

- Frontend: http://localhost:3000
- API: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui.html
- RabbitMQ: http://localhost:15672

Admin padrão:

- Usuário: `admin`
- Senha: `admin123`

Simulador de pagamento:

- Qualquer cartão terminado em `0000` é recusado.
- Os outros cartões são aprovados.

Observação: os produtos iniciais ficam no Flyway para a loja abrir com uma vitrine de exemplo. Eles podem ser trocados por dados reais pelo painel administrativo.
