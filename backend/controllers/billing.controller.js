const { Op } = require('sequelize');
const { Billing, User, Plan } = require('../models');

exports.getBillingRecords = async (req, res) => {
  try {
    const { user, startDate, endDate } = req.query;

    const where = {};

    if (startDate || endDate) {
      where.payment_date = {};
      if (startDate) where.payment_date[Op.gte] = new Date(startDate);
      if (endDate) where.payment_date[Op.lte] = new Date(endDate);
    }

    const userWhere = user
      ? {
          name: {
            [Op.like]: `%${user}%`
          }
        }
      : undefined;

    const records = await Billing.findAll({
      where,
      include: [
        {
          model: User,
          attributes: ['name'],
          where: userWhere
        },
        {
          model: Plan,
          attributes: ['name']
        }
      ],
      order: [['payment_date', 'DESC']]
    });

    const formatted = records.map(record => ({
      txnId: record.transaction_id,
      userName: record.User?.name || 'N/A',
      plan: record.Plan?.name || 'N/A',
      amount: parseFloat(record.amount),
      date: record.payment_date
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
