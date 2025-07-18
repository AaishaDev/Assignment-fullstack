const { User, Subscription, Plan } = require('../models');

exports.getUserDetails = async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      include: [User, Plan],
      order: [['start_date', 'DESC']]
    });

    const userMap = {};

    subs.forEach(sub => {
      const { id, name, email } = sub.User;
      const planName = sub.Plan?.name || 'N/A';
      const formatted = {
        plan: planName,
        startDate: sub.start_date,
        status: sub.status
      };

      if (!userMap[id]) {
        userMap[id] = {
          id,
          name,
          email,
          currentPlan: sub.status === 'active' ? planName : '',
          startDate:sub.start_date ,
          history: [formatted]
        };
      } else {
        if (sub.status === 'active' && !userMap[id].currentPlan) {
          userMap[id].currentPlan = planName;
          userMap[id].startDate = sub.start_date;
        }
        userMap[id].history.push(formatted);
      }
    });

    const formattedUsers = Object.values(userMap);

    res.json(formattedUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserDetailsById = async (req, res) => {
  const userId = req.params.id;

  try {
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const subscriptions = await Subscription.findAll({
      where: { user_id: userId },
      include: [Plan],
      order: [['start_date', 'ASC']],
    });

    if (!subscriptions.length) {
      return res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        currentPlan: null,
        startDate: null,
        planId: null,
        history: [],
        message: 'No subscriptions found',
      });
    }

    const activeSub = subscriptions.find(sub => sub.status === 'active');

    const history = subscriptions.map(sub => ({
      plan: sub.Plan?.name || 'Unknown Plan',
      startDate: sub.start_date,
      status: sub.status,
    }));

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      currentPlan: activeSub?.Plan?.name || null,
      startDate: activeSub?.start_date || null,
      planId: activeSub?.Plan?.id || null,
      history,
      message: activeSub ? undefined : 'No active subscription',
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUserSubscription = async (req, res) => {
  const { id } = req.params;
  const { planId } = req.body;

  if (!planId) {
    return res.status(400).json({ error: 'planId is required' });
  }

  try {
    await Subscription.update(
      { status: 'cancelled' },
      { where: { user_id: id, status: 'active' } }
    );
  
    res.status(201).json({ message: 'Subscription updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



