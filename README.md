# Introdução

Este repositório contém o frontend desenvolvido como parte do MVP para a disciplina de Desenvolvimento Full Stack, do curso de Pós-Graduação em Engenharia de Software da PUC-Rio.

A interface consome uma API RESTful separada para gerenciamento de tarefas e tem como objetivo aplicar os conceitos de desenvolvimento de APIs estudados ao longo da disciplina.

## Instalação e Execução

Siga as etapas abaixo para configurar e executar a API em seu ambiente de desenvolvimento.

### Pré-requisitos

Este frontend requer que a API backend esteja em execução.

1. **Clone e execute a API:** Siga as instruções no repositório [pucrio-mvp-fullstack-api](https://github.com/andrew8gmf/pucrio-mvp-fullstack-api).
2. **Verifique a porta:** A API deve estar rodando localmente na porta `5000`.

### 1. Clone o Repositório

Clone este repositório para a sua máquina local.

### 2. Executar a Aplicação

Como o projeto é uma SPA que roda puramente no navegador, não há necessidade de um servidor para o frontend. Simplesmente abra o arquivo index.html em seu navegador.

```bash
# Navegue até a pasta e abra o arquivo

# Windows
start index.html

# macOS ou Linux
open index.html
```

A aplicação irá se conectar automaticamente à API rodando na porta 5000 e exibirá suas tarefas.
