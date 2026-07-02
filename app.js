require('dotenv').config();
const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  customRoutes: [
    {
      path: '/health',
      method: ['GET'],
      handler: (req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok');
      },
    },
  ],
});

// /rk-hello — ephemeral greeting, visible only to the user who ran it
app.command('/rk-hello', async ({ command, ack }) => {
  await ack({
    response_type: 'ephemeral',
    text: `👋 Hello <@${command.user_id}>! I'm alive and listening. Try \`/rk-echo\` or \`/rk-feedback\` too.`,
  });
});

// /rk-echo <text> — posts the text back to the channel for everyone to see
app.command('/rk-echo', async ({ command, ack }) => {
  const text = (command.text || '').trim();

  if (!text) {
    await ack({
      response_type: 'ephemeral',
      text: 'Usage: `/rk-echo <text>` — give me something to echo!',
    });
    return;
  }

  await ack({
    response_type: 'in_channel',
    text: `🔁 <@${command.user_id}> says: ${text}`,
  });
});

// /rk-feedback — opens a modal form
app.command('/rk-feedback', async ({ command, ack, client, logger }) => {
  await ack();

  try {
    await client.views.open({
      trigger_id: command.trigger_id,
      view: {
        type: 'modal',
        callback_id: 'rk_feedback_modal',
        title: { type: 'plain_text', text: 'Send Feedback' },
        submit: { type: 'plain_text', text: 'Send' },
        close: { type: 'plain_text', text: 'Cancel' },
        blocks: [
          {
            type: 'input',
            block_id: 'feedback_block',
            label: { type: 'plain_text', text: 'Your feedback' },
            element: {
              type: 'plain_text_input',
              action_id: 'feedback_input',
              multiline: true,
              placeholder: {
                type: 'plain_text',
                text: 'Tell me what you think…',
              },
            },
          },
        ],
      },
    });
  } catch (error) {
    logger.error('Failed to open feedback modal:', error);
  }
});

// Modal submission — DM the submitter a thank-you confirmation
app.view('rk_feedback_modal', async ({ ack, body, view, client, logger }) => {
  await ack();

  const feedback = view.state.values.feedback_block.feedback_input.value;

  try {
    await client.chat.postMessage({
      channel: body.user.id,
      text: `🙏 Thanks for your feedback, <@${body.user.id}>! Here's what you sent:\n>${feedback}`,
    });
  } catch (error) {
    logger.error('Failed to DM feedback confirmation:', error);
  }
});

(async () => {
  const port = process.env.PORT || 3000;
  await app.start(port);
  console.log(`⚡ rk Slack bot is running on port ${port}`);
})();
