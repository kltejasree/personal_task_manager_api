import {Op} from 'sequelize';
import {Task, User} from '../models/index.js';
import {sendDailyDigestEmail} from './emailService.js';
import logger from '../utils/logger.js';

const generateDailyDigest = async () => {
  const users = await User.findAll({
    where: {
      isEmailVerified: true,
    },
  });
  const now = new Date();

  const indiaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  const startOfToday = new Date(`${indiaDate}T00:00:00+05:30`);

  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setUTCDate(startOfTomorrow.getUTCDate() + 1);

  for (const user of users) {
    const tasks = await Task.findAll({
      where: {
        userId: user.id,
        status: 'pending',
        dueDate: {
          [Op.lt]: startOfTomorrow,
        },
      },
    });

    const dueToday = tasks.filter((task) => {
      const dueDate = new Date(task.dueDate);
      return dueDate >= startOfToday;
    });

    const overdue = tasks.filter((task) => {
      const dueDate = new Date(task.dueDate);
      return dueDate < startOfToday;
    });

    const highPriority = tasks.filter(
        (task) => task.priority === 'high',
    );

    await sendDailyDigestEmail(
        user.email,
        user.username,
        {
          dueToday,
          overdue,
          highPriority,
        },
    );
    logger.info(`Daily digest prepared for ${user.email}`, {
      dueToday: dueToday.length,
      overdue: overdue.length,
      highPriority: highPriority.length,
    });
  }
};

export default generateDailyDigest;
