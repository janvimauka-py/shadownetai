import React, { useState } from 'react';
import { 
  Newspaper, 
  Search, 
  Plus, 
  ThumbsUp, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Clock, 
  Bookmark, 
  Filter 
} from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';
import { useModal } from '../../context/ModalContext';
import { EmergencyPost } from '../../types';

export const EmergencyBoardView: React.FC = () => {
  const { posts, upvotePost, createPost } = useAlerts();
  const { showToast } = useModal();

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<EmergencyPost['category']>('SHELTER');
  const [severity, setSeverity] = useState<EmergencyPost['severity']>('INFO');

  const categories = [
    { id: 'ALL', label: 'All Announcements' },
    { id: 'SHELTER', label: 'Shelters & Camps' },
    { id: 'EVACUATION', label: 'Evacuation Updates' },
    { id: 'ROAD_BLOCKAGE', label: 'Road Closures' },
    { id: 'SUPPLIES', label: 'Water & Food' },
    { id: 'MISSING', label: 'Missing Persons' },
    { id: 'RESCUE_UPDATE', label: 'Rescue Reports' },
  ];

  const filteredPosts = posts.filter((p) => {
    if (activeCategory !== 'ALL' && p.category !== activeCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    createPost({
      authorId: 'LOCAL-NODE',
      authorName: 'Citizen Contributor',
      title,
      content,
      category,
      severity,
      verified: false,
      isOfficial: false
    });

    setTitle('');
    setContent('');
    setShowCreateModal(false);
    showToast({
      title: 'Announcement Published',
      description: 'Your report is broadcasted to the community board cache.',
      type: 'SAFE'
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Emergency Information Board
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Decentralized community bulletin. Official state advisories, verified shelter spots, and relief distribution points.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4 text-[#62BFCB]" />
          <span>Post Community Update</span>
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-bold transition-all ${
                activeCategory === c.id
                  ? 'bg-[#34465D] text-white shadow-sm'
                  : 'bg-white border border-[#E5E9ED] text-[#6686A8] hover:text-[#34465D]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative shrink-0">
          <Search className="w-3.5 h-3.5 text-[#6686A8] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-60 pl-8 pr-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs bg-white focus:outline-none focus:border-[#62BFCB]"
          />
        </div>
      </div>

      {/* Posts Grid */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="py-20 text-center text-[#6686A8] text-xs">
            No announcements found in this category.
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div
              key={post.id}
              className={`p-6 rounded-3xl bg-white border shadow-sm transition-all space-y-3 ${
                post.isOfficial
                  ? 'border-[#239B62]/40 bg-[#E8F5E9]/10'
                  : post.severity === 'CRITICAL'
                  ? 'border-[#DC4545]/40 bg-[#FFEBEE]/10'
                  : 'border-[#E5E9ED]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {post.isOfficial && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#239B62] text-white flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> OFFICIAL ADVISORY
                      </span>
                    )}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF0F6] text-[#34465D] border border-[#D3DAE2]">
                      {post.category}
                    </span>
                    <span className="text-[10px] text-[#6686A8]">
                      {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-base text-[#34465D] mt-1">{post.title}</h3>
                </div>

                <button
                  onClick={() => upvotePost(post.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] border border-[#E5E9ED] text-xs font-bold text-[#34465D] transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-[#62BFCB]" />
                  <span>{post.upvotes}</span>
                </button>
              </div>

              <p className="text-xs text-[#34465D] leading-relaxed whitespace-pre-wrap">{post.content}</p>

              <div className="pt-2 border-t border-[#E5E9ED] flex items-center justify-between text-[11px] text-[#6686A8]">
                <span>Author: <b className="text-[#34465D]">{post.authorName}</b></span>
                <span className="font-medium">Stored in Local Mesh Cache</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Announcement Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#34465D]/40 backdrop-blur-md">
          <div className="bg-white rounded-3xl border border-[#E5E9ED] shadow-2xl p-6 max-w-lg w-full space-y-4">
            <h3 className="font-extrabold text-base text-[#34465D]">Create Emergency Bulletin Post</h3>
            <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Bottled Water Tanker Arrived at Sector 4"
                  className="w-full p-2.5 rounded-xl border border-[#E5E9ED] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#E5E9ED]"
                  >
                    <option value="SHELTER">Shelter / Camp</option>
                    <option value="EVACUATION">Evacuation</option>
                    <option value="ROAD_BLOCKAGE">Road Obstruction</option>
                    <option value="SUPPLIES">Supplies / Food / Water</option>
                    <option value="MISSING">Missing Person</option>
                    <option value="RESCUE_UPDATE">Rescue Status</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e: any) => setSeverity(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#E5E9ED]"
                  >
                    <option value="INFO">Informational</option>
                    <option value="WARNING">Warning / Caution</option>
                    <option value="CRITICAL">Critical Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Detailed Message</label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Provide precise location, time, and instructions..."
                  className="w-full p-2.5 rounded-xl border border-[#E5E9ED] min-h-[90px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold bg-[#34465D] text-white"
                >
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
