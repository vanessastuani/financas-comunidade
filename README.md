# Finanças Comunidade

**Uma ferramenta gratuita para organizar as finanças do seu pequeno negócio.**

O Finanças Comunidade é um sistema de gestão financeira destinado a microempreendedores, comerciantes, prestadores de serviços e trabalhadores autônomos. A iniciativa busca facilitar o acesso à tecnologia e ajudar na organização das vendas, despesas e compromissos financeiros do dia a dia.

Você não precisa saber programar para utilizar o sistema. Basta seguir as instruções de instalação abaixo. A aplicação funciona no navegador, em seu próprio computador, sem mensalidade ou cadastro online.

## 1. O que você pode fazer?

- Registrar vendas à vista, a prazo e parceladas.
- Organizar despesas e pagamentos a fornecedores.
- Acompanhar contas a pagar e a receber, incluindo vencimentos.
- Consultar o histórico de movimentações financeiras.
- Visualizar entradas, saídas e resultado de caixa em um painel financeiro.
- Controlar créditos pré-pagos de parceiros, caso seu negócio utilize essa modalidade.

## 2. Como instalar (Windows)

### Passo 1 — Instale o Node.js

Acesse [nodejs.org](https://nodejs.org/) e baixe uma versão LTS do Node.js, igual ou superior à 22.13. Execute o instalador e siga as instruções apresentadas na tela.

### Passo 2 — Baixe o Finanças Comunidade

Nesta página do GitHub, clique no botão verde **Code** e depois em **Download ZIP**. Após o download, clique com o botão direito no arquivo ZIP, escolha **Extrair tudo** e abra a pasta extraída que contém o arquivo `package.json`.

### Passo 3 — Prepare o sistema

Na pasta do sistema, clique com o botão direito em um espaço vazio e selecione **Abrir no Terminal**, caso disponível. Outra opção é clicar na barra de endereço do Explorador de Arquivos, digitar `cmd` e pressionar Enter.

Digite o comando abaixo e pressione Enter:

```bash
npm install
```

Aguarde a conclusão. Essa etapa requer conexão com a internet e normalmente só precisa ser realizada na primeira instalação.

### Passo 4 — Abra o sistema

No mesmo terminal, digite:

```bash
npm start
```

Abra seu navegador e acesse **[http://localhost:3000](http://localhost:3000)**.

Pronto! O sistema está disponível. Mantenha o terminal aberto enquanto estiver utilizando a ferramenta.

> Nas próximas utilizações, basta abrir o terminal na pasta do sistema, executar `npm start` e acessar o endereço novamente. Não é necessário repetir a instalação das dependências.

Usuários de Linux ou macOS podem seguir os mesmos comandos em um terminal aberto na pasta extraída.

## 3. Experimente antes de utilizar dados reais

O sistema possui um modo de demonstração com vendas, despesas e créditos fictícios. É ideal para conhecer as funcionalidades sem comprometer seus registros financeiros.

Se o sistema estiver aberto, encerre-o pressionando `Ctrl + C` no terminal. Em seguida, execute:

```bash
node server.js --demo
```

Acesse novamente [http://localhost:3000](http://localhost:3000). A indicação **DEMONSTRAÇÃO • dados fictícios** aparecerá na tela.

Todos os registros realizados nesse modo são temporários e serão descartados quando o servidor for encerrado. Para voltar ao ambiente real, encerre a demonstração e execute `npm start`.

## 4. Como utilizar o sistema

### 4.1. Visão geral

A página inicial apresenta os principais indicadores do seu negócio:

| Indicador | O que significa |
| --- | --- |
| Vendas registradas | Valor das vendas não canceladas no período selecionado. |
| Entradas realizadas | Dinheiro registrado como efetivamente recebido. |
| Saídas realizadas | Dinheiro registrado como efetivamente pago. |
| Resultado de caixa | Diferença entre entradas e saídas realizadas. |
| A receber | Valores pendentes de recebimento com vencimento no período. |
| A pagar | Valores pendentes de pagamento com vencimento no período. |
| Créditos disponíveis | Saldo total de créditos pré-pagos dos parceiros. |

Escolha um mês para filtrar os indicadores ou clique em **Todo o histórico**. O saldo de créditos representa o total disponível, independentemente do mês escolhido.

### 4.2. Vendas

1. Clique em **Vendas** no menu lateral.
2. Informe a descrição, o valor total e a data da venda.
3. Escolha a modalidade de pagamento: à vista, a prazo ou parcelado.
4. Para vendas a prazo ou parceladas, informe o primeiro vencimento. Em vendas parceladas, informe também a quantidade de parcelas.
5. Clique em **Registrar venda**.

Exemplo: uma venda de R$ 90,00 em três parcelas gera três recebimentos de R$ 30,00. Registre a baixa de cada parcela somente quando receber o pagamento.

Para cancelar uma venda, localize-a no histórico e clique em **Cancelar**. Informe a data e confirme a operação. Se houver valores já recebidos, o sistema registra o estorno financeiro, pressupondo que a devolução do dinheiro foi efetivamente realizada. O cancelamento não realiza transferências bancárias.

### 4.3. Despesas

1. Clique em **Despesas**.
2. Informe a descrição ou fornecedor, o valor e a data de vencimento.
3. Se já pagou a despesa, informe a data de pagamento. Caso contrário, deixe esse campo em branco.
4. Clique em **Registrar despesa**.

Exemplo: uma compra de materiais de R$ 50,00 ainda não paga será registrada como conta a pagar.

### 4.4. Contas e histórico

Acesse **Contas e histórico** para consultar entradas, saídas, valores pendentes e movimentações liquidadas. Utilize os filtros para localizar registros.

- **Pendente:** ainda não foi pago ou recebido.
- **Vencida:** passou da data de vencimento e continua pendente.
- **Liquidada:** o pagamento ou recebimento foi registrado.

Quando uma conta for efetivamente paga ou recebida, clique em **Dar baixa** e informe a data da movimentação no formato solicitado (AAAA-MM-DD).

### 4.5. Créditos pré-pagos (opcional)

Esta função é destinada a negócios que recebem pagamentos antecipados de clientes ou empresas parceiras. Se não trabalha com créditos, ignore este menu.

1. Abra **Créditos pré-pagos** e cadastre um parceiro.
2. Selecione o parceiro, informe o valor recebido antecipadamente e a data da recarga.
3. Clique em **Registrar recarga**.
4. Ao registrar uma venda, selecione o parceiro e informe quanto do crédito será utilizado.
5. Se houver valor restante, escolha a modalidade de pagamento correspondente.

Exemplo: um parceiro deposita R$ 200,00 antecipadamente e utiliza R$ 80,00 em uma compra. Seu saldo ficará em R$ 120,00. A utilização desse crédito não gera uma nova entrada de dinheiro, pois o pagamento já foi registrado na recarga.

Se a venda for cancelada, o crédito utilizado será restituído ao parceiro.

## 5. Faça seu primeiro teste

No modo demonstração, experimente:

1. Registrar uma venda à vista de R$ 100,00.
2. Registrar uma venda de R$ 90,00 em três parcelas.
3. Cadastrar uma despesa de R$ 30,00 ainda não paga.
4. Consultar as contas pendentes e registrar a baixa de uma delas.
5. Voltar à **Visão geral** e observar como os indicadores mudaram.

## 6. Seus dados e segurança

O sistema funciona localmente e os registros do ambiente normal são armazenados no arquivo `data/financas.sqlite`, dentro da pasta da aplicação.

- Fechar o navegador ou encerrar o servidor não apaga os registros do ambiente normal.
- Para fazer uma cópia de segurança, encerre o servidor e copie o arquivo `data/financas.sqlite` para um local seguro.
- Não compartilhe esse arquivo nem publique seus dados financeiros no GitHub.
- Cada empreendedor deve utilizar sua própria instalação. Esta versão não possui login ou separação de dados entre usuários.
- Não disponibilize o sistema diretamente na internet. Ele foi preparado para uso local.

O resultado de caixa não representa necessariamente lucro contábil ou saldo bancário. O sistema é uma ferramenta auxiliar de organização e não substitui acompanhamento contábil. Não há edição ou exclusão genérica de registros financeiros; utilize os procedimentos disponíveis de baixa e cancelamento.

## 7. Dúvidas frequentes

**Preciso pagar para usar?** Não. A ferramenta é disponibilizada gratuitamente.

**Preciso instalar um banco de dados separado?** Não. O banco de dados é criado automaticamente.

**Preciso de internet o tempo todo?** Não. A conexão é necessária para baixar o sistema e instalar suas dependências. Depois disso, o uso local pode ser feito sem internet.

**O comando npm não funciona. O que faço?** Verifique se instalou o Node.js e feche e reabra o terminal. Se o PowerShell bloquear o comando, tente usar o Prompt de Comando (cmd).

**O navegador não abre o sistema. O que faço?** Confirme que o terminal está aberto, que você executou `npm start` na pasta correta e que não houve mensagens de erro. Se a porta 3000 estiver ocupada, encerre a outra instância do sistema.

**Os dados demonstrativos não aparecem. O que faço?** Encerre o servidor anterior, execute `node server.js --demo`, atualize a página com `Ctrl + F5` e, se necessário, clique em **Todo o histórico**.

**Como encerrar o sistema?** Pressione `Ctrl + C` no terminal.

## 8. Contribua com a comunidade

O Finanças Comunidade é uma iniciativa acadêmica de apoio ao empreendedorismo e à inclusão digital. Sua experiência pode contribuir para o aprimoramento da ferramenta.

Caso encontre dificuldades, erros ou tenha sugestões de funcionalidades, utilize a aba **Issues** deste repositório, se estiver habilitada. Nunca inclua dados pessoais, informações de clientes ou valores financeiros confidenciais em publicações ou solicitações de suporte.

---

**Finanças Comunidade — Tecnologia gratuita para pequenos negócios.**
