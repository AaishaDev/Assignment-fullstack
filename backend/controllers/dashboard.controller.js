const { User, Subscription, Billing, Plan } = require('../models');
const { Op, fn, col, where } = require('sequelize');


exports.getDashboardMetrics = async (req, res) => {
  try {
    const totalUsers = await User.count();

    const activeSubscriptions = await Subscription.count({
      where: { status: 'active' },
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyIncome = await Billing.sum('amount', {
      where: {
        payment_date: {
          [Op.gte]: startOfMonth,
        },
      },
    });

    const [mrrResult] = await Subscription.findAll({
      attributes: [[fn('SUM', col('Plan.price')), 'mrr']],
      where: {
        status: 'active',
      },
      include: [
        {
          model: Plan,
          attributes: [],
          where: { billing_cycle: 'monthly' },
        },
      ],
      raw: true,
    });



    const mrr = parseFloat(mrrResult.mrr || 0);

    res.json({
      totalUsers,
      activeSubscriptions,
      mrr,
      monthlyIncome: monthlyIncome || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

