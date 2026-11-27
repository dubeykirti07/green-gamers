import express from 'express';
import mongoose from 'mongoose';
import authMiddleware from '../middleware/auth.js';
import User from '../models/User.js';
import Plant from '../models/Plant.js';
import ProgressUpdate from '../models/ProgressUpdate.js';
import Reminder from '../models/Reminder.js';
import Reward, { awardXp } from '../models/Reward.js';
import { sanitizeUser } from './authRoutes.js';

const getLocalDateKey = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getDateKeyOffset = (offsetDays, fromDate = new Date()) => {
  const target = new Date(fromDate);
  target.setDate(target.getDate() + offsetDays);
  return getLocalDateKey(target);
};

const SAMPLE_LEADERBOARD_ENTRIES = [
  {
    _id: 'sample-ranger-1',
    name: 'Aarav Sharma',
    role: 'individual',
    location: 'Pune, India',
    xp: 720,
    level: 8,
    badges: ['Seedling Starter', 'Canopy Tracker', 'Eco Caretaker', 'Green-Sense Scout', 'Forest Guardian']
  },
  {
    _id: 'sample-ranger-2',
    name: 'EcoRoots Foundation',
    role: 'ngo',
    organizationName: 'EcoRoots Foundation',
    location: 'New Delhi, India',
    xp: 640,
    level: 7,
    badges: ['Drive Initiator', 'Canopy Multiplier', 'Carbon Crusher', 'Forest Guardian']
  },
  {
    _id: 'sample-ranger-3',
    name: 'Priya Nair',
    role: 'individual',
    location: 'Bengaluru, India',
    xp: 590,
    level: 6,
    badges: ['Seedling Starter', 'Eco Caretaker', 'Canopy Ranger', 'Balcony Botanist']
  },
  {
    _id: 'sample-ranger-4',
    name: 'Rohan Mehta',
    role: 'individual',
    location: 'Jaipur, India',
    xp: 480,
    level: 5,
    badges: ['Seedling Starter', 'Canopy Tracker', 'Carbon Crusher']
  },
  {
    _id: 'sample-ranger-5',
    name: 'Dr. Meera Sen',
    role: 'individual',
    location: 'Kolkata, India',
    xp: 430,
    level: 5,
    badges: ['Seedling Starter', 'Soil Alchemist', 'Leaf Detective']
  },
  {
    _id: 'sample-ranger-6',
    name: 'GreenPulse Urban Group',
    role: 'ngo',
    organizationName: 'GreenPulse Urban Group',
    location: 'Mumbai, India',
    xp: 380,
    level: 4,
    badges: ['Drive Initiator', 'Eco Caretaker', 'Canopy Tracker']
  },
  {
    _id: 'sample-ranger-7',
    name: 'Ananya Das',
    role: 'individual',
    location: 'Hyderabad, India',
    xp: 310,
    level: 4,
    badges: ['Seedling Starter', 'Canopy Tracker']
  },
  {
    _id: 'sample-ranger-8',
    name: 'Vikram Joshi',
    role: 'individual',
    location: 'Chandigarh, India',
    xp: 240,
    level: 3,
    badges: ['Seedling Starter', 'Eco Caretaker']
  },
  {
    _id: 'sample-ranger-9',
    name: 'Tara Singh',
    role: 'individual',
    location: 'Bhopal, India',
    xp: 160,
    level: 2,
    badges: ['Seedling Starter']
  }
];

const buildUnifiedLeaderboard = (realUsers = [], currentUserId = null) => {
  const realMap = new Map();
  realUsers.forEach((u) => {
    const id = u?._id?.toString?.() ?? String(u?._id ?? '');
    realMap.set(id, {
      _id: id,
      name: u.name || 'Eco Ranger',
      role: u.role || 'individual',
      organizationName: u.organizationName || '',
      location: u.location || 'India',
      xp: Number(u.xp || 0),
      level: Number(u.level || 1),
      badges: Array.isArray(u.badges) ? u.badges : [],
      isCurrentUser: currentUserId ? id === String(currentUserId) : false,
      isReal: true
    });
  });

  const combined = [...realMap.values()];

  SAMPLE_LEADERBOARD_ENTRIES.forEach((sample) => {
    if (!realMap.has(sample._id)) {
      combined.push({
        ...sample,
        isCurrentUser: false,
        isReal: false
      });
    }
  });

  combined.sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    return (b.badges?.length || 0) - (a.badges?.length || 0);
  });

  return combined.slice(0, 15).map((entry, idx) => ({
    ...entry,
    rank: idx + 1
  }));
};

const calculateStreakAndHeatmap = ({ rewards = [], reminders = [], updates = [], plants = [], user = null }) => {
  const dateActivityMap = new Map();

  const recordActivity = (dateVal, xp = 0, text = 'Eco Activity') => {
    if (!dateVal) return;
    const key = getLocalDateKey(dateVal);
    if (!key) return;
    const existing = dateActivityMap.get(key) || { count: 0, xp: 0, activities: [] };
    existing.count += 1;
    existing.xp += Number(xp) || 0;
    if (text && !existing.activities.includes(text)) {
      existing.activities.push(text);
    }
    dateActivityMap.set(key, existing);
  };

  rewards.forEach((r) => {
    recordActivity(r.createdAt, r.xp, r.description || `Activity: ${r.action}`);
  });

  reminders.forEach((rem) => {
    if (rem.completed && rem.completedAt) {
      recordActivity(rem.completedAt, 0, `Completed task: ${rem.title}`);
    }
  });

  updates.forEach((u) => {
    recordActivity(u.recordedAt || u.createdAt, 0, `Growth log: ${u.heightCm || 0}cm`);
  });

  plants.forEach((p) => {
    recordActivity(p.plantingDate || p.createdAt, 0, `Planted: ${p.plantName}`);
  });

  const activeDateSet = new Set(dateActivityMap.keys());
  const todayKey = getLocalDateKey(new Date());
  const yesterdayKey = getDateKeyOffset(-1);

  const todayActive = activeDateSet.has(todayKey);
  const yesterdayActive = activeDateSet.has(yesterdayKey);

  let currentStreak = 0;
  if (todayActive) {
    currentStreak = 1;
    let offset = -1;
    while (activeDateSet.has(getDateKeyOffset(offset))) {
      currentStreak++;
      offset--;
    }
  } else if (yesterdayActive) {
    currentStreak = 1;
    let offset = -2;
    while (activeDateSet.has(getDateKeyOffset(offset))) {
      currentStreak++;
      offset--;
    }
  }

  // Calculate best streak across user history
  const sortedDates = [...activeDateSet].sort();
  let bestStreak = 0;
  let tempStreak = 0;
  let prevDate = null;

  for (const dateStr of sortedDates) {
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const prevD = new Date(prevDate);
      const currD = new Date(dateStr);
      const diffDays = Math.round((currD - prevD) / 86400000);
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    prevDate = dateStr;
    if (tempStreak > bestStreak) bestStreak = tempStreak;
  }
  bestStreak = Math.max(bestStreak, currentStreak);

  // Generate 70 days matrix (10 weeks)
  const heatmapDays = [];
  const totalDays = 70;
  const today = new Date();

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateKey = getLocalDateKey(d);
    const data = dateActivityMap.get(dateKey) || { count: 0, xp: 0, activities: [] };

    let level = 0;
    if (data.count > 0 || data.xp > 0) {
      if (data.xp >= 150 || data.count >= 4) level = 4;
      else if (data.xp >= 60 || data.count >= 3) level = 3;
      else if (data.xp >= 20 || data.count >= 2) level = 2;
      else level = 1;
    }

    heatmapDays.push({
      date: dateKey,
      dayOfWeek: d.getDay(),
      formattedDate: d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      weekday: d.toLocaleDateString(undefined, { weekday: 'short' }),
      count: data.count,
      xp: data.xp,
      level,
      activities: data.activities.slice(0, 4)
    });
  }

  const userBadges = Array.isArray(user?.badges) ? user.badges : [];
  const hasClaimed5DayReward = userBadges.includes('5-Day Green Streak');
  const eligibleStreak = Math.max(currentStreak, bestStreak);
  const canClaim5DayReward = eligibleStreak >= 5 && !hasClaimed5DayReward;

  return {
    currentStreak,
    bestStreak,
    todayActive,
    activeDaysCount: activeDateSet.size,
    totalActivityCount: [...dateActivityMap.values()].reduce((sum, item) => sum + item.count, 0),
    hasClaimed5DayReward,
    canClaim5DayReward,
    eligibleStreak,
    heatmapDays
  };
};

const router = express.Router();

const ECO_CHALLENGES = [
  {
    id: 'daily-streak-maintainer',
    title: 'Streak Maintainer (Daily)',
    description: 'Perform any plant care, watering, AI scan, or log today to keep your streak alive.',
    rewardXp: 15,
    badge: 'Streak Pioneer',
    isStreakTask: true
  },
  {
    id: 'urban-canopy-sprint',
    title: 'Urban Canopy Sprint',
    description: 'Register a new plant in an under-greened zone and track its canopy growth.',
    rewardXp: 25,
    badge: 'Challenge Champion'
  },
  {
    id: 'zero-miss-watering',
    title: 'Zero-Miss Hydration Week',
    description: 'Complete 3 consecutive watering reminders on time to keep your saplings thriving.',
    rewardXp: 25,
    badge: 'Hydration Hero'
  },
  {
    id: 'green-sense-detective',
    title: 'Green-Sense Health Detective',
    description: 'Run AI leaf diagnostics across your collection to spot stress before it spreads.',
    rewardXp: 25,
    badge: 'Botanical Analyst'
  }
];

router.use(authMiddleware);

router.get('/dashboard', async (req, res, next) => {
  try {
    const [user, plants, updates, reminders, allRewards, realUsers] = await Promise.all([
      User.findById(req.userId).select('-password'),
      Plant.find({ userId: req.userId }).sort({ createdAt: -1 }).lean(),
      ProgressUpdate.find({ userId: req.userId }).sort({ recordedAt: 1 }).lean(),
      Reminder.find({ userId: req.userId })
        .populate('plantId', 'plantName speciesName status')
        .sort({ completed: 1, dueDate: 1 })
        .lean(),
      Reward.find({ userId: req.userId }).sort({ createdAt: -1 }).lean(),
      User.find().select('name role organizationName location xp level badges').sort({ xp: -1 }).limit(15).lean()
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const totalPlants = plants.length;
    const todayKey = getLocalDateKey();
    const completedReminders = reminders.filter((r) => r.completed).length;
    const pendingReminders = reminders.filter(
      (r) => !r.completed && (!r.dueDate || getLocalDateKey(r.dueDate) <= todayKey)
    );
    const aiScanRewards = allRewards.filter((r) => r.action === 'AI_SCAN').length;
    const careActivities = completedReminders + updates.length + aiScanRewards;

    const streakAndHeatmap = calculateStreakAndHeatmap({
      rewards: allRewards,
      reminders,
      updates,
      plants,
      user
    });

    const unifiedLeaderboard = buildUnifiedLeaderboard(realUsers, req.userId);

    const estimatedCo2OffsetKg = Number(
      plants
        .reduce((acc, p) => {
          const growthFactor = Math.max(1, (p.currentHeightCm || 10) / Math.max(1, p.initialHeightCm || 10));
          return acc + (p.co2OffsetKgPerYear || 12) * Math.min(2, growthFactor);
        }, 0)
        .toFixed(1)
    );

    const estimatedOxygenKg = Number(
      plants
        .reduce((acc, p) => {
          const growthFactor = Math.max(1, (p.currentHeightCm || 10) / Math.max(1, p.initialHeightCm || 10));
          return acc + (p.oxygenKgPerYear || 8.5) * Math.min(2, growthFactor);
        }, 0)
        .toFixed(1)
    );

    const speciesList = [...new Set(plants.map((p) => p.speciesName).filter(Boolean))];
    const healthBreakdown = plants.reduce((acc, p) => {
      const st = p.status || 'Healthy';
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    }, {});

    const healthyCount = (healthBreakdown.Healthy || 0) + (healthBreakdown.Thriving || 0);
    const readinessScore = Math.min(
      100,
      totalPlants * 15 +
        updates.length * 10 +
        completedReminders * 8 +
        Math.min(30, Math.round((user.xp || 0) / 10))
    );
    let readinessTier = 'Seedling Volunteer';
    if (readinessScore >= 75) readinessTier = 'Lead Drive Mentor';
    else if (readinessScore >= 40) readinessTier = 'Verified Caretaker';

    const ngoVolunteerReadiness = {
      readinessTier,
      readinessScore,
      verifiedPlants: totalPlants,
      healthyPlantsCount: healthyCount,
      growthLogsCount: updates.length,
      completedRemindersCount: completedReminders,
      aiScansCount: aiScanRewards,
      eligibleForDrives: readinessScore >= 30 || totalPlants >= 1
    };

    const plantCarePortfolio = {
      totalPlants,
      uniqueSpeciesCount: speciesList.length,
      speciesList,
      healthBreakdown,
      growthLogsCount: updates.length,
      latestGrowthUpdateAt: updates.length > 0 ? updates[updates.length - 1].recordedAt : null
    };

    const plantNameMap = new Map(
      (plants || [])
        .filter((p) => p?._id != null)
        .map((p) => [p._id?.toString?.() ?? String(p._id ?? ''), p.plantName])
    );
    let growthSeries = (updates || []).map((u) => ({
      date: new Date(u?.recordedAt || Date.now()).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      }),
      plantName: plantNameMap.get(u?.plantId?.toString?.() ?? String(u?.plantId ?? '')) || 'Plant',
      heightCm: u?.heightCm ?? 0,
      canopyCoveragePct: u?.canopyCoveragePct ?? 0,
      growthPercentage: u?.growthPercentage ?? 0
    }));

    if (growthSeries.length === 0 && plants.length > 0) {
      growthSeries = plants.slice(0, 6).map((p) => ({
        date: new Date(p.plantingDate || p.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        }),
        plantName: p.plantName,
        heightCm: p.currentHeightCm || p.initialHeightCm || 10,
        canopyCoveragePct: 18,
        growthPercentage: 0
      }));
    }

    const challenges = ECO_CHALLENGES.map((c) => ({
      ...c,
      joined: (user.joinedChallenges || []).includes(c.id),
      completedToday: c.isStreakTask ? streakAndHeatmap.todayActive : false
    }));

    return res.json({
      user: {
        ...sanitizeUser(user),
        nextLevelXp: (user.level || 1) * 100
      },
      summary: {
        totalPlants,
        careActivities,
        estimatedCo2OffsetKg,
        estimatedOxygenKg,
        pendingRemindersCount: pendingReminders.length,
        currentStreak: streakAndHeatmap.currentStreak,
        bestStreak: streakAndHeatmap.bestStreak
      },
      plantCarePortfolio,
      ngoVolunteerReadiness,
      growthSeries,
      pendingReminders,
      allReminders: reminders,
      leaderboard: unifiedLeaderboard,
      challenges,
      streakInfo: {
        currentStreak: streakAndHeatmap.currentStreak,
        bestStreak: streakAndHeatmap.bestStreak,
        todayActive: streakAndHeatmap.todayActive,
        activeDaysCount: streakAndHeatmap.activeDaysCount,
        hasClaimed5DayReward: streakAndHeatmap.hasClaimed5DayReward,
        canClaim5DayReward: streakAndHeatmap.canClaim5DayReward,
        eligibleStreak: streakAndHeatmap.eligibleStreak
      },
      activityHeatmap: streakAndHeatmap.heatmapDays,
      recentRewards: allRewards.slice(0, 25)
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/reminders', async (req, res, next) => {
  try {
    const reminders = await Reminder.find({ userId: req.userId })
      .populate('plantId', 'plantName speciesName status')
      .sort({ completed: 1, dueDate: 1 });
    return res.json({ reminders });
  } catch (error) {
    return next(error);
  }
});

router.post('/reminders', async (req, res, next) => {
  try {
    const { plantId, title, careType = 'Custom', dueDate, intervalDays = 0, notes = '' } = req.body;
    if (!plantId || !title || !title.trim() || !dueDate) {
      return res.status(400).json({ message: 'plantId, title, and dueDate are required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(plantId)) {
      return res.status(400).json({ message: 'Invalid plantId.' });
    }

    const plant = await Plant.findById(plantId);
    if (!plant) {
      return res.status(404).json({ message: 'Plant not found.' });
    }
    if ((plant.userId?.toString?.() ?? String(plant.userId ?? '')) !== String(req.userId ?? '')) {
      return res.status(403).json({ message: 'Forbidden: you do not own this plant.' });
    }

    const reminder = await Reminder.create({
      plantId: plant._id,
      userId: req.userId,
      title: title.trim(),
      careType,
      dueDate: new Date(dueDate),
      intervalDays: Math.max(0, Number(intervalDays) || 0),
      notes
    });

    const populated = await reminder.populate('plantId', 'plantName speciesName status');
    return res.status(201).json({ reminder: populated });
  } catch (error) {
    return next(error);
  }
});

const handleCompleteReminder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid reminder ID.' });
    }

    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }
    if ((reminder.userId?.toString?.() ?? String(reminder.userId ?? '')) !== String(req.userId ?? '')) {
      return res.status(403).json({ message: 'Forbidden: you do not own this reminder.' });
    }

    if (reminder.completed) {
      const user = await User.findById(req.userId).select('-password');
      return res.json({
        reminder,
        nextReminder: null,
        xpAwarded: 0,
        duplicate: true,
        newlyUnlockedBadges: [],
        user
      });
    }

    reminder.completed = true;
    reminder.completedAt = new Date();
    await reminder.save();

    const plant = await Plant.findById(reminder.plantId);
    if (plant && (plant.userId?.toString?.() ?? String(plant.userId ?? '')) === String(req.userId ?? '')) {
      if (reminder.careType === 'Watering') {
        plant.lastWateredAt = new Date();
        if (plant.status === 'Needs Water') plant.status = 'Healthy';
      } else if (reminder.careType === 'Fertilizing') {
        plant.lastFertilizedAt = new Date();
      }
      await plant.save();
    }

    const todayKey = getLocalDateKey();
    const plantIdStr = reminder.plantId?.toString?.() ?? String(reminder.plantId ?? 'general');
    const rewardResult = await awardXp({
      userId: req.userId,
      action: 'REMINDER_COMPLETED',
      xp: 20,
      eventKey: `daily-care:${req.userId}:${plantIdStr}:${reminder.careType || 'Care'}:${todayKey}`,
      description: `Completed care task: ${reminder.title}`
    });

    return res.json({
      reminder,
      nextReminder: null,
      xpAwarded: rewardResult.xpAwarded,
      alreadyClaimedToday: Boolean(rewardResult.duplicate || rewardResult.xpAwarded === 0),
      newlyUnlockedBadges: rewardResult.newlyUnlockedBadges,
      user: rewardResult.user
    });
  } catch (error) {
    return next(error);
  }
};

router.patch('/reminders/:id/complete', handleCompleteReminder);
router.post('/reminders/:id/complete', handleCompleteReminder);

router.delete('/reminders/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid reminder ID.' });
    }
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }
    if ((reminder.userId?.toString?.() ?? String(reminder.userId ?? '')) !== String(req.userId ?? '')) {
      return res.status(403).json({ message: 'Forbidden: you do not own this reminder.' });
    }
    await reminder.deleteOne();
    return res.json({ message: 'Reminder deleted.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/challenges/:challengeId/join', async (req, res, next) => {
  try {
    const { challengeId } = req.params;
    const challenge = ECO_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    await User.findByIdAndUpdate(req.userId, {
      $addToSet: { joinedChallenges: challenge.id }
    });

    const rewardResult = await awardXp({
      userId: req.userId,
      action: 'CHALLENGE_JOINED',
      xp: 25,
      eventKey: `challenge-join:${req.userId}:${challenge.id}`,
      description: `Joined challenge: ${challenge.title}`,
      badge: challenge.badge
    });

    return res.json({
      challengeId: challenge.id,
      xpAwarded: rewardResult.xpAwarded,
      duplicate: rewardResult.duplicate,
      newlyUnlockedBadges: rewardResult.newlyUnlockedBadges,
      user: rewardResult.user
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/leaderboard', async (req, res, next) => {
  try {
    const realUsers = await User.find()
      .select('name role organizationName location xp level badges')
      .sort({ xp: -1 })
      .limit(15)
      .lean();
    const leaderboard = buildUnifiedLeaderboard(realUsers, req.userId);
    return res.json({ leaderboard });
  } catch (error) {
    return next(error);
  }
});

router.post('/maintain-streak', async (req, res, next) => {
  try {
    const todayKey = getLocalDateKey();
    const eventKey = `streak-maintain:${req.userId}:${todayKey}`;
    const rewardResult = await awardXp({
      userId: req.userId,
      action: 'STREAK_MAINTAINED',
      xp: 15,
      eventKey,
      description: `Maintained daily eco activity streak on ${todayKey}`,
      badge: 'Streak Pioneer'
    });

    return res.json({
      message: rewardResult.duplicate
        ? "Today's streak activity is already maintained!"
        : 'Daily streak maintained! +15 XP earned.',
      xpAwarded: rewardResult.xpAwarded,
      alreadyClaimedToday: rewardResult.duplicate,
      user: rewardResult.user
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/claim-streak-5day', async (req, res, next) => {
  try {
    const [rewards, reminders, updates, plants, user] = await Promise.all([
      Reward.find({ userId: req.userId }).lean(),
      Reminder.find({ userId: req.userId, completed: true }).lean(),
      ProgressUpdate.find({ userId: req.userId }).lean(),
      Plant.find({ userId: req.userId }).lean(),
      User.findById(req.userId).select('-password')
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const streakAndHeatmap = calculateStreakAndHeatmap({
      rewards,
      reminders,
      updates,
      plants,
      user
    });

    const eligibleStreak = streakAndHeatmap.eligibleStreak;
    if (eligibleStreak < 5) {
      return res.status(400).json({
        message: `A 5-day active streak is required to claim this milestone. Current streak: ${eligibleStreak} day(s).`
      });
    }

    const milestoneCycle = Math.floor(eligibleStreak / 5);
    const eventKey = `streak-5day-milestone:${req.userId}:cycle-${milestoneCycle}`;

    const rewardResult = await awardXp({
      userId: req.userId,
      action: 'STREAK_5DAY_MILESTONE',
      xp: 100,
      eventKey,
      description: `Reached 5-Day Green Consistency Streak Milestone (${eligibleStreak} days)`,
      badge: '5-Day Green Streak'
    });

    if (rewardResult.duplicate) {
      return res.json({
        message: 'You have already claimed your 5-Day Streak milestone reward for this cycle!',
        alreadyClaimed: true,
        user: rewardResult.user
      });
    }

    return res.json({
      message: 'Unlocked 5-Day Green Streak milestone! +100 XP & Badge awarded!',
      xpAwarded: rewardResult.xpAwarded,
      newlyUnlockedBadges: rewardResult.newlyUnlockedBadges,
      user: rewardResult.user
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/rewards', async (req, res, next) => {
  try {
    const rewards = await Reward.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ rewards });
  } catch (error) {
    return next(error);
  }
});

export default router;
