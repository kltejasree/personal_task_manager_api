import nodemailer from 'nodemailer';
import config from '../config/index.js';

const transporter = nodemailer.createTransport({
  host: config.mail.host,
  port: Number(config.mail.port),
  secure: Number(config.mail.port) === 465,
  auth: {
    user: config.mail.user,
    pass: config.mail.password,
  },

});

export default transporter;
