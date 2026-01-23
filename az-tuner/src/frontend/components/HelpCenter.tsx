import React, { useState } from 'react';
import { Search, HelpCircle, Book, Video, MessageCircle, ExternalLink } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export default function HelpCenter() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const faqs: FAQItem[] = [
    {
      question: 'How does CloudKeeper connect to my Azure account?',
      answer: 'CloudKeeper uses Azure Active Directory authentication with read-only permissions. We never modify your resources without explicit consent.',
      category: 'setup',
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes! We are SOC 2 Type II certified and use bank-level encryption. All data is encrypted in transit and at rest. We only request read-only access to your Azure subscription.',
      category: 'security',
    },
    {
      question: 'How are savings calculated?',
      answer: 'Savings are calculated based on current Azure pricing, resource utilization metrics, and industry best practices. We provide conservative estimates to ensure accuracy.',
      category: 'billing',
    },
    {
      question: 'Can I undo recommendations?',
      answer: 'Yes! All recommendations are suggestions only. You have full control over which optimizations to apply. We never make changes without your approval.',
      category: 'features',
    },
    {
      question: 'How often does CloudKeeper scan my resources?',
      answer: 'By default, we scan every 24 hours. Professional plans can configure custom scan schedules or trigger manual scans anytime.',
      category: 'features',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Topics', icon: HelpCircle },
    { id: 'setup', label: 'Setup', icon: Book },
    { id: 'security', label: 'Security', icon: HelpCircle },
    { id: 'billing', label: 'Billing', icon: HelpCircle },
    { id: 'features', label: 'Features', icon: HelpCircle },
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="card-premium p-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Help Center</h2>
        <p className="text-slate-600">Find answers to common questions</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search for help..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
        />
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* FAQs */}
      <div className="space-y-4 mb-8">
        {filteredFAQs.map((faq, idx) => (
          <details
            key={idx}
            className="group bg-slate-50 rounded-lg border-2 border-slate-200 hover:border-blue-300 transition-colors"
          >
            <summary className="cursor-pointer p-6 font-bold text-slate-900 flex items-center justify-between">
              <span>{faq.question}</span>
              <HelpCircle className="text-blue-600 group-open:rotate-180 transition-transform" size={20} />
            </summary>
            <div className="px-6 pb-6 text-slate-600 leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>

      {/* Support Resources */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 border-t border-slate-200">
        <a
          href="#"
          className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors group"
        >
          <Video className="text-blue-600" size={24} />
          <div className="flex-1">
            <div className="font-semibold text-slate-900">Video Tutorials</div>
            <div className="text-sm text-slate-600">Watch guides</div>
          </div>
          <ExternalLink className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
        </a>

        <a
          href="#"
          className="flex items-center gap-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors group"
        >
          <Book className="text-green-600" size={24} />
          <div className="flex-1">
            <div className="font-semibold text-slate-900">Documentation</div>
            <div className="text-sm text-slate-600">Read full docs</div>
          </div>
          <ExternalLink className="text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
        </a>

        <a
          href="#"
          className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors group"
        >
          <MessageCircle className="text-purple-600" size={24} />
          <div className="flex-1">
            <div className="font-semibold text-slate-900">Contact Support</div>
            <div className="text-sm text-slate-600">Get help</div>
          </div>
          <ExternalLink className="text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
        </a>
      </div>
    </div>
  );
}
