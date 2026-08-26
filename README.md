# SellNow

SellNow é um projeto de e-commerce em camadas com Spring Boot, React, PostgreSQL, Redis e RabbitMQ.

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

Observação: os produtos iniciais ficam no Flyway para a loja abrir com uma vitrine de exemplo. Eles podem ser removidos ou trocados por dados reais quando houver cadastro administrativo.
