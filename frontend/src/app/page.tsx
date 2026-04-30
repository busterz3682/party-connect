'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { usersApi } from '@/lib/api';

export default function JoinPage() {
  const [nickname, setNickname] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;

    setIsLoading(true);
    try {
      // MVP를 위해 첫 번째 파티에 자동으로 참여하거나, 
      // 미리 생성된 특정 파티 ID를 사용합니다.
      // (테스트용으로 백엔드에서 미리 생성한 ID가 필요함)
      const partyId = "default-party-id"; 
      
      const user = await usersApi.join(partyId, nickname);
      sessionStorage.setItem('userId', user.id);
      sessionStorage.setItem('nickname', user.nickname);
      
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Join error:', error);
      alert(error.message || '참여 중 오류가 발생했습니다. (파티가 아직 생성되지 않았을 수 있습니다.)');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
            Party <span className="text-accent">Connect</span>
          </h1>
          <p className="text-slate-400">오프라인 파티의 새로운 즐거움</p>
        </div>

        <div className="glass-morphism p-8 rounded-3xl shadow-2xl">
          <form onSubmit={handleJoin} className="space-y-6">
            <div>
              <label htmlFor="nickname" className="block text-sm font-medium text-slate-300 mb-2">
                사용하실 닉네임을 입력해주세요
              </label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="예: 댄싱머신, 분위기메이커"
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover-scale disabled:opacity-50 disabled:transform-none"
            >
              {isLoading ? '입장 중...' : '파티 입장하기'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-700/50 text-center">
            <p className="text-xs text-slate-500">
              별도의 가입 없이 닉네임만으로 익명 참여가 가능합니다.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
