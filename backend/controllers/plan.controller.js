const { Plan, Subscription, Billing } = require('../models');

exports.getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.findAll();
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.createPlan = async (req, res) => {
  const { name, price, billing_cycle, features } = req.body;
  try {
    const plan = await Plan.create({
      name,
      price,
      billing_cycle,
      features
    });
    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePlan = async (req, res) => {
  const { id } = req.params;
  const { name, price, billing_cycle, features } = req.body;

  try {
    const plan = await Plan.findByPk(id);

    if (!plan) {
      return res.status(404).json({ error: 'Plan not found' });
    }


    plan.name = name;
    plan.price = price;
    plan.billing_cycle = billing_cycle;
    plan.features = features;

    await plan.save(); 

    res.json({ message: 'Plan updated', updatedPlan: plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.deletePlan = async (req, res) => {
  try {
    const planId = req.params.id;

    // Adjust column name based on actual foreign key in your DB
    const subscriptionCount = await Subscription.count({ where: { plan_id: planId } });

    const billingCount = await Billing.count({ where: { plan_id: planId } });

    if (subscriptionCount > 0) {
      return res.status(400).json({ error: 'Cannot delete plan with active subscriptions' });
    }

    if (billingCount > 0) {
      return res.status(400).json({ error: 'Cannot delete plan with billing history' });
    }

    const deleted = await Plan.destroy({ where: { id: planId } });
    if (!deleted) return res.status(404).json({ error: 'Plan not found' });

    res.json({ message: 'Plan deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

