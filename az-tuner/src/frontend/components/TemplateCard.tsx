import React from 'react';
import { TrendingDown, Shield, CheckCircle, Zap, Database, Archive, DollarSign, UserCheck, Lock, FileText, Globe, Wifi, Edit, Trash } from 'lucide-react';

interface TemplateCardProps {
  template: {
    id: string;
    name: string;
    description: string;
    category: string;
    icon?: string;
    isPremium: boolean;
    usageCount: number;
    averageTimeSaved?: number;
    estimatedImpact?: string;
    tags: string[];
    isApplied?: boolean;
    appliedCount?: number;
    isOwned?: boolean;
  };
  onApply: (templateId: string) => void;
  isApplying?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

// Icon map
const iconMap: Record<string, React.ComponentType<any>> = {
  TrendingDown,
  Shield,
  CheckCircle,
  Zap,
  Database,
  Archive,
  DollarSign,
  UserCheck,
  Lock,
  FileText,
  Globe,
  Wifi,
};

// Category colors
const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  cost_optimization: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-200',
  },
  security_hardening: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  compliance: {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
  },
  performance: {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
};

// Impact colors
const impactColors: Record<string, string> = {
  High: 'text-red-600 bg-red-50',
  Medium: 'text-yellow-600 bg-yellow-50',
  Low: 'text-gray-600 bg-gray-50',
};

export default function TemplateCard({ template, onApply, isApplying, onEdit, onDelete }: TemplateCardProps) {
  const IconComponent = template.icon ? iconMap[template.icon] || CheckCircle : CheckCircle;
  const categoryStyle = categoryColors[template.category] || categoryColors.cost_optimization;

  return (
    <div
      className={`
        relative bg-white rounded-lg border-2 shadow-sm hover:shadow-md transition-all
        ${template.isApplied ? 'border-green-300 bg-green-50/30' : 'border-gray-200'}
      `}
    >
      {/* Premium Badge */}
      {template.isPremium && (
        <div className="absolute top-3 right-3 z-10">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
            ⭐ Premium
          </span>
        </div>
      )}

      {/* Applied Badge */}
      {template.isApplied && (
        <div className="absolute top-3 left-3 z-10">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
            ✓ Applied
          </span>
        </div>
      )}

      <div className="p-6">
        {/* Icon & Title */}
        <div className="flex items-start gap-4 mb-4">
          <div className={`p-3 rounded-lg ${categoryStyle.bg} ${categoryStyle.border} border`}>
            <IconComponent className={categoryStyle.text} size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{template.name}</h3>
            <p className="text-sm text-gray-500 capitalize">
              {template.category.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{template.description}</p>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm">
          {template.estimatedImpact && (
            <div className="flex items-center gap-1">
              <span className="text-gray-500">Impact:</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${impactColors[template.estimatedImpact]}`}>
                {template.estimatedImpact}
              </span>
            </div>
          )}
          {template.averageTimeSaved && (
            <div className="flex items-center gap-1">
              <span className="text-gray-500">Saves:</span>
              <span className="font-medium text-gray-900">{template.averageTimeSaved}h</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <span className="text-gray-500">Used:</span>
            <span className="font-medium text-gray-900">{template.usageCount}×</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {template.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-700"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Action Button */}
        {template.isOwned ? (
            <div className="flex gap-2">
                <button
                    onClick={() => onApply(template.id)}
                    className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 font-medium flex items-center justify-center gap-2"
                >
                    Apply
                </button>
                <button
                    onClick={() => onEdit && onEdit(template.id)}
                    className="px-3 py-2 border border-blue-200 bg-blue-50 rounded-md hover:bg-blue-100 text-blue-600 font-medium flex items-center justify-center"
                    title="Edit Template"
                >
                    <Edit size={16} />
                </button>
                <button
                    onClick={() => onDelete && onDelete(template.id)}
                    className="px-3 py-2 border border-red-200 bg-red-50 rounded-md hover:bg-red-100 text-red-600 font-medium flex items-center justify-center"
                    title="Delete Template"
                >
                    <Trash size={16} />
                </button>
            </div>
        ) : (
            <button
            onClick={() => onApply(template.id)}
            disabled={isApplying || template.isApplied}
            className={`
                w-full px-4 py-2 rounded-md font-medium transition-colors
                ${
                template.isApplied
                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                    : isApplying
                    ? 'bg-purple-100 text-purple-400 cursor-wait'
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }
            `}
            >
            {isApplying ? 'Applying...' : template.isApplied ? `Applied to ${template.appliedCount} subscription(s)` : 'Apply Template'}
            </button>
        )}
      </div>
    </div>
  );
}
