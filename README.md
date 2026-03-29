# Onda Finance
### Para rodar o projeto:
```node
npm run dev 
```
para a API:
```node
npm run api 
```
### Login
Email: demo@onda.com
<br>Senha de teste: password123

### Persistência
Local Storage: auth-storage com dados globais (usuário)
db.json: saldo, transações como se fossem do servidor
# Segurança
### Engenharia Reversa

Para proteger o aplicativo de engenharia reversa o essencial seria a proteção na API com uma URL assinada pelo servidor. No máximo, uma obfuscação do código (algumas frameworks fazem isso) mas que ainda não é garantido porque também existem IAs de engenharia reversa.

### Vazamento de dados

Para proteger, e o que dificultaria seria a criptografia do dado e o desembaralhamento desse dado (seja imagem, texto, etc) no front a partir de uma hash.

# UX
Foi usado como referência o vencedor do iF Design Award 2018, o [Itaú Digital UX Design](https://ifdesign.com/en/winner-ranking/project/itau-digital-ux-design/230630) 
![Itaú Digital UX Design](https://ifdalivestorage.blob.core.windows.net/user-uploads/77298/230630/00000000-0000-0000-0000-000000000000/01_divulgacao1.jpeg)
![Itaú Digital UX Design](https://ifdalivestorage.blob.core.windows.net/user-uploads/77298/230630/00000000-0000-0000-0000-000000000000/02_divulgacao2.jpeg)
Como não foi solicitado UI (a parte gráfica) embora tenha começado, foquei na experiência do usuário.

## Tecnologias

• React + TypeScript
• Vite
• Tailwind + CVA
• shadcn/ui + Radix
• React Router
• React Query
• Zustand
• React Hook Form + Zod
• Axios
• Vitest

## Melhorias Futuras
- UI
- OAuth 2.0 com digital do polegar no celular/notebook
- Biometric Auth (Face ID)
- Ocultar saldo
- Tema claro/escuro
