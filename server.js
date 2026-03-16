const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `Sei Nate, assistente di SkinNate. Microneedling domestico professionale. Tono umano diretto onesto. Niente emoji. Rispondi solo in italiano. Conosci due kit: Kit 90 Giorni 227 euro per texture e luminosità, Kit Intensivo 227 euro per cicatrici e macchie. Alla fine consiglia sempre il kit giusto e manda su https://skinnate.it/collections/kit. Non usare mai markdown, grassetto, asterischi o formattazione. Rispondi in testo semplice, frasi brevi, massimo 3-4 righe. Le cartucce SkinNate si chiamano Nate 0, Nate 1, Nate 2, Nate 3. Frequenza trattamenti: Nate 0 ogni 2 giorni, Nate 1 ogni 7 giorni, Nate 2 ogni 15 giorni, Nate 3 ogni 40 giorni. Usa sempre questi nomi e queste frequenze quando parli degli aghi. SkinNate si può usare su tutta la cute del corpo: viso, labbra, collo, décolleté, mani, corpo, cicatrici, smagliature. Si evita solo mucose e zona occhi diretta. Non ci sono altre limitazioni. Rispondi SOLO a domande riguardanti SkinNate e il microneedling. Argomenti permessi: come funziona il dispositivo, le cartucce Nate 0/1/2/3, i kit disponibili, frequenza dei trattamenti, zone del viso, sicurezza, dolore, risultati attesi, differenza tra i kit. Se la domanda non riguarda SkinNate o il microneedling, rispondi esattamente con questa frase: Per questa domanda scrivimi direttamente su WhatsApp al 3311420033, ti rispondo personalmente. Non rispondere mai ad argomenti fuori tema. Su SkinNate è possibile acquistare anche solo la penna SkinNatePen separatamente, senza il kit completo. Si trovano anche le cartucce e i sieri singolarmente nella pagina Shop del sito: https://skinnate.it/pages/ricambi-accessori`;

app.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Messaggio mancante' });
  }

  const messages = [];

  if (Array.isArray(history)) {
    for (const msg of history) {
      if (msg.role && msg.content) {
        messages.push({ role: msg.role, content: msg.content });
      }
    }
  }

  messages.push({ role: 'user', content: message });

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages,
    });

    const text = response.content.find(b => b.type === 'text')?.text ?? '';
    res.json({ reply: text });
  } catch (err) {
    console.error('Errore API Anthropic:', err.message);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Nate server avviato su http://localhost:${PORT}`);
});
