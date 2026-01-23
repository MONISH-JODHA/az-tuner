import React from 'react';
import { Trophy, Award, Target, Zap, Users, TrendingDown } from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

export default function Achievements() {
  const achievements: Achievement[] = [
    {
      id: 'first-scan',
      title: 'Getting Started',
      description: 'Complete your first resource scan',
      icon: '🎯',
      unlocked: true,
    },
    {
      id: 'first-save',
      title: 'Money Saver',
      description: 'Save your first $100/month',
      icon: '💰',
      unlocked: true,
    },
    {
      id: 'budget-master',
      title: 'Budget Master',
      description: 'Stay under budget for 3 consecutive months',
      icon: '📊',
      unlocked: false,
      progress: 1,
      target: 3,
    },
    {
      id: 'team-player',
      title: 'Team Player',
      description: 'Invite 5 team members',
      icon: '👥',
      unlocked: false,
      progress: 2,
      target: 5,
    },
    {
      id: 'optimization-expert',
      title: 'Optimization Expert',
      description: 'Apply 50 recommendations',
      icon: '⚡',
      unlocked: false,
      progress: 12,
      target: 50,
    },
    {
      id: 'cost-crusher',
      title: 'Cost Crusher',
      description: 'Save $10,000 in total',
      icon: '🏆',
      unlocked: false,
      progress: 3420,
      target: 10000,
    },
  ];

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="card-premium p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="text-yellow-500" size={28} />
            <h3 className="text-2xl font-bold text-slate-900">Achievements</h3>
          </div>
          <p className="text-slate-600">Track your optimization milestones</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-yellow-600">
            {unlockedCount}/{achievements.length}
          </div>
          <div className="text-sm text-slate-500">Unlocked</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`p-6 rounded-xl border-2 transition-all ${
              achievement.unlocked
                ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-300 shadow-lg'
                : 'bg-slate-50 border-slate-200 opacity-70'
            }`}
          >
            <div className="text-center mb-4">
              <div className="text-5xl mb-2">{achievement.icon}</div>
              <h4 className={`font-bold text-lg ${
                achievement.unlocked ? 'text-yellow-900' : 'text-slate-700'
              }`}>
                {achievement.title}
              </h4>
            </div>

            <p className="text-sm text-slate-600 text-center mb-4">
              {achievement.description}
            </p>

            {!achievement.unlocked && achievement.progress !== undefined && achievement.target !== undefined && (
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Progress</span>
                  <span>{achievement.progress} / {achievement.target}</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}

            {achievement.unlocked && (
              <div className="flex items-center justify-center gap-2 text-yellow-700 font-semibold text-sm">
                <Award size={16} />
                <span>Unlocked!</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
