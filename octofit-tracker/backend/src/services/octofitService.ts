import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw Object.assign(new Error('Activity input is required'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = _input as Record<string, unknown>;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || !type.trim()
    || typeof minutes !== 'number'
  ) {
    throw Object.assign(new Error('Activity requires userId, teamId, type, and minutes'), { status: 400 });
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('Invalid user or team ID'), { status: 400 });
  }
  if (!Number.isFinite(minutes) || minutes < 1) {
    throw Object.assign(new Error('Minutes must be a positive number'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId),
    Team.findById(teamId),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }
  const userTeamId = user.team?.toString();
  const teamIdForUser = team._id.toString();
  const teamContainsUser = team.members.some(
    (memberId) => memberId.toString() === user._id.toString(),
  );
  if (userTeamId !== teamIdForUser || !teamContainsUser) {
    throw Object.assign(new Error('User is not a member of the selected team'), { status: 400 });
  }

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw Object.assign(new Error('Team input is required'), { status: 400 });
  }

  const { name, mascot, members = [] } = _input as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim() || typeof mascot !== 'string' || !mascot.trim()) {
    throw Object.assign(new Error('Team requires name and mascot'), { status: 400 });
  }
  if (!Array.isArray(members)) {
    throw Object.assign(new Error('Team members must be an array'), { status: 400 });
  }
  if (members.some((memberId) => typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId))) {
    throw Object.assign(new Error('Invalid team member ID'), { status: 400 });
  }

  const memberIds = [...new Set(members as string[])];
  const existingMembers = await User.find({ _id: { $in: memberIds } });
  if (existingMembers.length !== memberIds.length) {
    throw Object.assign(new Error('Team member not found'), { status: 404 });
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });
  await Team.updateMany(
    { _id: { $ne: team._id } },
    { $pull: { members: { $in: memberIds } } },
  );
  await User.updateMany(
    { _id: { $in: memberIds } },
    { $set: { team: team._id } },
  );

  return team.toObject();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    { $sort: { totalPoints: -1, _id: 1 } },
  ]);

  if (totals.length === 0) {
    return [];
  }

  const teams = await Team.find({
    _id: { $in: totals.map((entry) => entry._id) },
  }).lean();
  const teamNames = new Map(
    teams.map((team) => [team._id.toString(), team.name]),
  );

  return totals.map((entry, index) => ({
    teamId: entry._id.toString(),
    teamName: teamNames.get(entry._id.toString()) ?? '',
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(_userEmail: string) {
  const user = await User.findOne({ email: _userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const latestActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();

  const activityType = latestActivity?.type?.toLowerCase();
  const fitnessGoal = user.fitnessGoal?.toLowerCase();
  const focus = activityType === 'strength'
    ? 'strength'
    : activityType === 'run' || activityType === 'cycle'
      ? 'endurance'
      : fitnessGoal;

  const workout = focus
    ? await Workout.findOne({ focus }).lean()
    : await Workout.findOne().lean();

  if (!workout) {
    return [];
  }

  const reason = latestActivity
    ? `Matched to your recent ${activityType} activity`
    : `Matched to your ${fitnessGoal} fitness goal`;

  return [{ ...workout, reason }];
}

export { User };
