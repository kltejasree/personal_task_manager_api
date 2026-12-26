import transporter from '../connections/mail.js';
import config from '../config/index.js';

const sendTaskReminderEmail = async (email, task) => {
  await transporter.sendMail({
    from: config.mail.user,
    to: email,
    subject: `Task Reminder: ${task.title}`,
    text: `Hello,

    This is a reminder for your task: ${task.title}.

    Description: ${task.description || 'No description'}
    Due Date: ${task.dueDate}

    Please complete your task on time.

    Regards,
    Task Manager`,
  });
};

const sendDailyDigestEmail = async (email, username, tasks) => {
  const info = await transporter.sendMail({
    from: config.mail.user,
    to: email,
    subject: 'Your Daily Task Digest',
    text: `Hello ${username},

    Here is your daily task summary.
    Tasks Due Today:
    ${tasks.dueToday.map((task) => `- ${task.title}`).join('\n')}
    Overdue Tasks:
    ${tasks.overdue.map((task) => `- ${task.title}`).join('\n')}
    High Priority Tasks:
    ${tasks.highPriority.map((task) => `- ${task.title}`).join('\n')}
    Have a productive day!`,

  });
  logger.info('Daily digest email SMTP response', {
    to: email,
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
    pending: info.pending,
  });
};

const sendVerificationOtpEmail = async (email, otp) => {
  await transporter.sendMail({
    from: config.mail.user,
    to: email,
    subject: 'Verify Your Email - Personal Task Manager',
    text: `Hello
    Thank you for registering with Personal Task Manager.
    Your email verification OTP is: ${otp}
    This OTP is valid  for 5 minutes.
    Pleasee do not share this OTP with anyone.

    Regards,
    Personal Task Manager
    `,
  });
};
export {sendTaskReminderEmail, sendDailyDigestEmail, sendVerificationOtpEmail};
