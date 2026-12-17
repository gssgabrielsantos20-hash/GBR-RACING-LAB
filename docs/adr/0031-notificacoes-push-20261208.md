# ADR 0031 — Notificações push (Web Push)

**Status:** aprovado e aplicado no Supabase em 08/12/2026 (autorização do responsável: "Excelente, pode prosseguir").

## Decisão
- **Padrão aberto, custo zero:** Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID) implementado só com WebCrypto em `supabase/functions/send-push/webpush.mjs`, sem serviço pago nem biblioteca externa. Testado em `tests/web-push-crypto-20261208.test.js` (cifra decifrada pelo lado do navegador e assinatura VAPID verificada).
- **Chave privada VAPID no Supabase Vault**, criada pela própria Edge Function na primeira chamada; nunca passou por chat, repositório ou navegador. Lida só pelo `service_role` (`push_vapid_private`). A chave pública fica em `push_config` (leitura pública).
- **Tabelas:** `push_subscriptions` (RLS: cada usuário só vê/edita/apaga as próprias; cadastro via RPC `push_register`; apagada em cascata com a conta), `push_config`, `push_log` (só administradores leem).
- **Envio:** Edge Function `send-push` com JWT obrigatório; `action:"send"` só para quem está em `academy_admins` (conferido no servidor); assunto, título (80), mensagem (240) e link interno validados; inscrições vencidas (404/410) removidas automaticamente.
- **App:** painel "Notificações no celular" em Avisos (ativar, escolher assuntos, desativar), formulário de envio visível só para administradores, item no menu Mais, handlers `push` e `notificationclick` no `sw.js`. No iPhone, só funciona com o GBR na Tela de Início (iOS 16.4+), com instruções na tela.

## Rollback
Remover o painel (`push.js`) e os handlers do `sw.js`; no Supabase: `drop function public.push_register, public.push_set_vapid, public.push_vapid_private; drop table public.push_log, public.push_subscriptions, public.push_config;`, apagar o segredo `gbr_vapid_private_jwk` do Vault e a função `send-push`.
