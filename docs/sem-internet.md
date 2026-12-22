# Sem internet

[← Voltar ao README](../README.md)

Um notebook (Windows ou Linux) vira o servidor: o banco é copiado para ele e os celulares entram pela rede do local, sem
internet. Precisa de Node.js 20 ou mais novo, Git, a pasta do projeto e o `.env`.

**Antes, com internet** (de preferência no dia, com os eventos já configurados):

```bash
bash offline/preparar.sh
```

Confere o Node.js, instala o PostgreSQL se faltar (pergunta antes), copia o banco inteiro, confere tabela por tabela e
monta o sistema. Pode repetir quantas vezes quiser: a cópia nova entra no lugar e a anterior fica guardada com a data
(`bingo_antes_AAAAMMDD_HHMMSS`).

**Na festa, sem internet:** ligue o roteador, conecte o notebook nele e rode:

```bash
bash offline/iniciar.sh
```

Ele mostra o endereço para os celulares, e o QR code já sai com esse endereço. Deixe a janela aberta; Ctrl+C desliga.
As telas mostram a etiqueta "Off-line" no topo.

No Windows, use o Git Bash. No PowerShell, `bash` sozinho costuma ser o do WSL; chame o do Git:

```powershell
& "C:\Program Files\Git\bin\bash.exe" offline/iniciar.sh
```

O que saber antes:

- **O que acontece off-line fica no notebook.** Não volta para o banco da internet. O preparo seguinte guarda esses dados,
  mas não os junta.
- **Distribua as cartelas já na rede da festa.** A cartela fica presa ao endereço em que foi pega: quem pegou pela
  internet não a encontra no endereço do notebook.
- **Roteador de celular aceita poucos aparelhos** (varia com o modelo). Para muita gente, use um roteador Wi-Fi, mesmo sem
  internet.
- Peça para desligarem os dados móveis: alguns celulares largam o Wi-Fi que não tem internet.
- O firewall pode barrar os celulares. O script pergunta se pode liberar a porta, só para a rede local.
- O banco local fica em `offline/dados` (fora do git), só atende o próprio notebook e tem senha própria.
- Para mexer no banco local, com o modo ligado: `npm run acesso -- fulano --local`.
