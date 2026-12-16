import 'dotenv/config';
import { SarvamAIClient } from 'sarvamai';

const apiKey = process.env.SARVAM_API_KEY?.trim();

if (!apiKey) {
  console.error('Sarvam API key not detected.');
  process.exit(1);
}

const client = new SarvamAIClient({
  apiSubscriptionKey: apiKey
});

try {
  const response = await client.chat.completionsV2({
    model: 'sarvam-105b-conversations',
    messages: [
      {
        role: 'user',
        content: 'What is the capital of India?'
      }
    ]
  }, { maxRetries: 0 });

  console.log(response.choices[0].message.content);

} catch (error) {
  console.error('Sarvam API error:', error.statusCode ?? 'Connection failed');
}