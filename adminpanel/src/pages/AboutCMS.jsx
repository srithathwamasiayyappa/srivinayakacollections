import React, { useEffect, useState } from 'react';
import API from '../api';
import { 
  CheckCircle, 
  AlertTriangle, 
  X, 
  Image as ImageIcon, 
  Save, 
  Plus, 
  Trash2, 
  Info,
  Type,
  History,
  Users2,
  Quote,
  Layout
} from 'lucide-react';
import { getImageDisplayUrl, getUploadUrl } from '../config/urls';

const AboutCMS = () => {
  const [page, setPage] = useState(null);
  const [activeTab, setActiveTab] = useState('hero');
  const [formData, setFormData] = useState({
    title: '', // Sacred Text Title
    content: '', // Sacred Text Content
    metadata: {
      hero: { subtitle: 'The Eternal Legacy', title: 'Our Philosophy' },
      heritage: {
        subtitle: 'The Loom of Legend',
        title: 'Where Every Thread Whispers a Story.',
        description: '',
        stat1Value: '2,000+',
        stat1Label: 'Active Looms',
        stat2Value: '15+',
        stat2Label: 'States Represented',
        image: ''
      },
      artisan: {
        subtitle: 'Artisan Spotlight',
        title: 'Meet Murugan, the 4th Gen Weaver.',
        description: '',
        stat1Value: '42 Years',
        stat1Label: 'At the Loom',
        stat2Value: 'Kanchipuram',
        stat2Label: 'Master Studio',
        image: ''
      },
      footer: {
        subtitle: 'Continual Discovery',
        title: 'Be part of our unending story.',
        description: ''
      }
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      try {
        const { data } = await API.get('/api/pages/about-us');
        setPage(data);
        if (data) {
          setFormData({
            title: data.title || '',
            content: data.content || '',
            metadata: {
              hero: data.metadata?.hero || formData.metadata.hero,
              heritage: data.metadata?.heritage || formData.metadata.heritage,
              artisan: data.metadata?.artisan || formData.metadata.artisan,
              footer: data.metadata?.footer || formData.metadata.footer,
            }
          });
        }
      } catch (err) {
        setError('Failed to load About Us content');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, []);

  const handleImageUpload = async (e, path) => {
    const file = e.target.files[0];
    if (!file) return;
    const fm = new FormData();
    fm.append('image', file);
    try {
      const { data } = await API.post('/api/upload', fm);
      const url = getUploadUrl(data);
      
      const parts = path.split('.');
      if (parts.length === 2) {
        setFormData(prev => ({
          ...prev,
          metadata: {
            ...prev.metadata,
            [parts[0]]: { ...prev.metadata[parts[0]], [parts[1]]: url }
          }
        }));
      }
    } catch (err) {
      setError('Upload failed');
    }
  };

  const handleMetadataChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        [section]: { ...prev.metadata[section], [field]: value }
      }
    }));
  };

  const handleSubmit = async (e) => {
    if(e) e.preventDefault();
    if (!page?._id) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await API.put(`/api/pages/${page._id}`, formData);
      setSuccess('About Us page updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save About Us content');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 flex items-center justify-center min-h-screen"><div className="w-12 h-12 border-4 border-amber-900 border-t-transparent rounded-full animate-spin"></div></div>;

  const TabButton = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-all font-bold text-xs uppercase tracking-widest ${activeTab === id ? 'border-amber-900 text-amber-900 bg-amber-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
    >
      <Icon size={16} /> {label}
    </button>
  );

  return (
    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tighter uppercase italic">About Us Management</h1>
          <p className="text-gray-500 mt-1">Sculpt the narrative, legacy, and philosophy of your brand.</p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="bg-amber-900 hover:bg-black text-white px-10 py-4 rounded-2xl flex items-center justify-center gap-3 font-bold shadow-xl transition active:scale-95 disabled:opacity-60"
        >
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save size={20} />}
          {saving ? 'Saving...' : 'Publish Evolution'}
        </button>
      </header>

      {success && (
        <div className="mb-8 bg-green-50 text-green-700 px-6 py-4 rounded-2xl flex items-center justify-between text-sm border border-green-100 animate-fade-in">
          <span className="flex items-center gap-3 font-bold"><CheckCircle size={18} /> {success}</span>
          <button onClick={() => setSuccess('')} className="hover:rotate-90 transition-transform"><X size={18} /></button>
        </div>
      )}
      {error && (
        <div className="mb-8 bg-red-50 text-red-700 px-6 py-4 rounded-2xl flex items-center justify-between text-sm border border-red-100 animate-fade-in">
          <span className="flex items-center gap-3 font-bold"><AlertTriangle size={18} /> {error}</span>
          <button onClick={() => setError('')} className="hover:rotate-90 transition-transform"><X size={18} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Editor Side */}
        <div className="xl:col-span-5 space-y-8">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex overflow-x-auto hide-scrollbar border-b border-gray-100">
              <TabButton id="hero" icon={Layout} label="Hero" />
              <TabButton id="heritage" icon={History} label="Heritage" />
              <TabButton id="artisan" icon={Users2} label="Artisan" />
              <TabButton id="sacred" icon={Quote} label="Story" />
              <TabButton id="footer" icon={Info} label="Footer" />
            </div>

            <div className="p-8">
              {activeTab === 'hero' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 mb-4">
                    <p className="text-[10px] text-amber-900 font-bold uppercase tracking-widest leading-relaxed flex items-center gap-2"><Info size={14} /> The hero occupies the top section with a high-contrast dark background.</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Top Subtitle</label>
                    <input className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold tracking-[0.2em] uppercase" value={formData.metadata.hero.subtitle} onChange={e => handleMetadataChange('hero', 'subtitle', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Main Title</label>
                    <input className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-2xl font-serif italic" value={formData.metadata.hero.title} onChange={e => handleMetadataChange('hero', 'title', e.target.value)} />
                  </div>
                </div>
              )}

              {activeTab === 'heritage' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                       <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Heritage Image</label>
                       <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                         <div className="w-16 h-16 rounded-xl bg-white overflow-hidden flex items-center justify-center border border-gray-200">
                           {formData.metadata.heritage.image ? <img src={getImageDisplayUrl(formData.metadata.heritage.image)} className="w-full h-full object-cover" /> : <ImageIcon size={20} className="text-gray-300" />}
                         </div>
                         <div className="flex-1">
                            <input type="file" className="text-[10px] w-full" onChange={e => handleImageUpload(e, 'heritage.image')} />
                            <p className="text-[9px] text-gray-400 mt-1 uppercase font-bold tracking-tighter italic">Portrait orientation (3:4) recommended.</p>
                         </div>
                       </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Section Tag</label>
                      <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold" value={formData.metadata.heritage.subtitle} onChange={e => handleMetadataChange('heritage', 'subtitle', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Headline</label>
                      <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold" value={formData.metadata.heritage.title} onChange={e => handleMetadataChange('heritage', 'title', e.target.value)} />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Story Fragment</label>
                      <textarea rows="4" className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs leading-relaxed" value={formData.metadata.heritage.description} onChange={e => handleMetadataChange('heritage', 'description', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Stat 1 Value</label>
                      <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold" value={formData.metadata.heritage.stat1Value} onChange={e => handleMetadataChange('heritage', 'stat1Value', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Stat 1 Label</label>
                      <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-[10px] uppercase font-black" value={formData.metadata.heritage.stat1Label} onChange={e => handleMetadataChange('heritage', 'stat1Label', e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'artisan' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="col-span-2">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Artisan Image</label>
                      <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="w-16 h-16 rounded-xl bg-white overflow-hidden flex items-center justify-center border border-gray-200">
                          {formData.metadata.artisan.image ? <img src={getImageDisplayUrl(formData.metadata.artisan.image)} className="w-full h-full object-cover" /> : <ImageIcon size={20} className="text-gray-300" />}
                        </div>
                        <input type="file" className="text-[10px]" onChange={e => handleImageUpload(e, 'artisan.image')} />
                      </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Headline</label>
                    <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold" value={formData.metadata.artisan.title} onChange={e => handleMetadataChange('artisan', 'title', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Quote / Bio</label>
                    <textarea rows="4" className="w-full bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs leading-relaxed" value={formData.metadata.artisan.description} onChange={e => handleMetadataChange('artisan', 'description', e.target.value)} />
                  </div>
                </div>
              )}

              {activeTab === 'sacred' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Section Headline</label>
                    <input className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xl font-serif italic" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">The Extended Story (HTML)</label>
                    <textarea rows="15" className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-[13px] font-mono leading-relaxed" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} />
                  </div>
                </div>
              )}

              {activeTab === 'footer' && (
                <div className="space-y-6 animate-fade-in">
                   <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Journey Title</label>
                    <input className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xl font-serif italic" value={formData.metadata.footer.title} onChange={e => handleMetadataChange('footer', 'title', e.target.value)} />
                  </div>
                   <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Final Call to Action Text</label>
                    <textarea rows="3" className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs leading-relaxed" value={formData.metadata.footer.description} onChange={e => handleMetadataChange('footer', 'description', e.target.value)} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Preview Side */}
        <div className="xl:col-span-7">
          <div className="bg-[#FCFAF7] rounded-[3rem] shadow-2xl border border-gray-200 overflow-hidden sticky top-10 max-h-[90vh] flex flex-col group">
            <div className="bg-white px-8 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
               <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
               </div>
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Live Browser Preview (Scaled-Down)</span>
               <div className="w-20" />
            </div>

            <div className="flex-1 overflow-y-auto hide-scrollbar scroll-smooth p-10 bg-white">
               {/* PREVIEW SECTIONS START */}
               
               {/* Hero Preview */}
               <div className="bg-[#2D241E] py-20 px-10 rounded-[2rem] text-center mb-10 relative overflow-hidden">
                  <span className="text-[#DBB37C] font-bold tracking-[0.4em] text-[8px] mb-4 block uppercase opacity-80">{formData.metadata.hero.subtitle}</span>
                  <h1 className="text-4xl font-serif text-white mb-6 leading-tight">{formData.metadata.hero.title}</h1>
                  <div className="flex justify-center gap-2 items-center">
                    <div className="w-10 h-px bg-amber-900/30"></div>
                    <div className="w-2 h-2 rounded-full border border-amber-900/40"></div>
                    <div className="w-10 h-px bg-amber-900/30"></div>
                  </div>
               </div>

               {/* Heritage Preview */}
               <div className="grid grid-cols-2 gap-10 items-center mb-20 px-4">
                  <div className="rounded-[2.5rem] overflow-hidden aspect-[3/4] shadow-xl border border-gray-100 order-1">
                     <img src={getImageDisplayUrl(formData.metadata.heritage.image) || 'https://via.placeholder.com/300x400'} className="w-full h-full object-cover" />
                  </div>
                  <div className="order-2 pl-4">
                    <span className="text-[#A67C3D] font-bold uppercase tracking-[0.3em] text-[8px] mb-4 block">{formData.metadata.heritage.subtitle}</span>
                    <h2 className="text-2xl font-serif text-gray-900 mb-4 tracking-tighter leading-tight">{formData.metadata.heritage.title}</h2>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-light mb-6 line-clamp-4">{formData.metadata.heritage.description || 'Legacy description goes here...'}</p>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                         <span className="text-xl font-serif text-gray-900">{formData.metadata.heritage.stat1Value}</span>
                         <span className="block text-[8px] text-gray-400 font-bold uppercase tracking-tight">{formData.metadata.heritage.stat1Label}</span>
                       </div>
                       <div>
                         <span className="text-xl font-serif text-gray-900">{formData.metadata.heritage.stat2Value}</span>
                         <span className="block text-[8px] text-gray-400 font-bold uppercase tracking-tight">{formData.metadata.heritage.stat2Label}</span>
                       </div>
                    </div>
                  </div>
               </div>

               {/* Sacred Text Preview */}
               <div className="max-w-xl mx-auto mb-20">
                  <div className="bg-[#FCFAF7] px-8 py-12 rounded-[3rem] border border-gray-100 relative group shadow-sm">
                    <div className="text-center mb-8">
                        <span className="text-amber-700 font-black uppercase tracking-[0.4em] text-[8px] block mb-2">The Sacred Text</span>
                        <h3 className="text-xl font-serif text-gray-900 leading-tight">{formData.title || 'Sacred Headline'}</h3>
                        <div className="w-8 h-1 bg-amber-900/20 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div 
                      className="text-[10px] text-center text-gray-500 leading-loose prose-sm" 
                      dangerouslySetInnerHTML={{ __html: formData.content || 'Share your story...' }}
                    />
                  </div>
               </div>

               {/* Journey Footer Preview */}
               <div className="bg-[#2D241E] py-16 px-10 rounded-[2rem] text-center text-white relative overflow-hidden mb-10">
                  <span className="text-[#DBB37C]/50 font-bold tracking-[0.4em] text-[7px] mb-6 block uppercase">{formData.metadata.footer.subtitle}</span>
                  <h2 className="text-3xl font-serif mb-8 leading-[1.1]">{formData.metadata.footer.title}</h2>
                  <p className="text-white/40 text-[10px] max-w-sm mx-auto mb-10 leading-relaxed italic">{formData.metadata.footer.description || 'Final narrative message...'}</p>
                  <div className="flex gap-4 justify-center">
                     <div className="w-24 h-10 rounded-full bg-amber-600/30 border border-amber-600/50"></div>
                     <div className="w-24 h-10 rounded-full border border-white/10"></div>
                  </div>
               </div>

               {/* PREVIEW SECTIONS END */}
            </div>
            
            <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 shrink-0">
               <div className="flex items-center justify-center gap-4 text-[9px] font-black text-gray-400 uppercase tracking-widest italic group-hover:text-amber-900 transition-colors">
                 <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                 Synchronized Content Core
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutCMS;


