'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usersApi, partiesApi, interactionsApi } from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';

interface User {
  id: string;
  nickname: string;
}

interface Message {
  senderNickname: string;
  content: string;
  createdAt: string;
}

interface Interaction {
  senderNickname: string;
  type: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [participants, setParticipants] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Interaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 모달 상태
  const [showParticipants, setShowParticipants] = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [selectedReceiver, setSelectedReceiver] = useState<User | null>(null);
  const [messageContent, setMessageContent] = useState('');
  const [isSending, setIsSending] = useState(false);

  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    setUserId(sessionStorage.getItem('userId'));
  }, []);

  const socket = useSocket(userId);

  // 유저 정보 및 참가자 목록 로드
  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        const userData = await usersApi.get(userId);
        setUser(userData);

        // 파티 정보 + 참가자 목록 가져오기
        const partyData = await partiesApi.get(userData.partyId);
        setParticipants(partyData.users.filter((u: User) => u.id !== userId));
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  // 실시간 이벤트 리스너
  useEffect(() => {
    if (!socket) return;

    socket.on('new-message', (data: Message) => {
      setMessages((prev) => [data, ...prev]);
    });

    socket.on('new-interaction', (data: Interaction) => {
      setNotifications((prev) => [data, ...prev]);
    });

    return () => {
      socket.off('new-message');
      socket.off('new-interaction');
    };
  }, [socket]);

  // 쪽지 보내기
  const handleSendMessage = async () => {
    if (!selectedReceiver || !messageContent.trim() || !userId) return;

    setIsSending(true);
    try {
      await interactionsApi.sendMessage(userId, selectedReceiver.id, messageContent);
      setMessageContent('');
      setSelectedReceiver(null);
      setShowMessageForm(false);
      alert('쪽지가 전송되었습니다!');
    } catch (error: any) {
      alert(error.message || '쪽지 전송에 실패했습니다.');
    } finally {
      setIsSending(false);
    }
  };

  // 호감도 보내기
  const handleSendHeart = async (receiverId: string, type: 'LIKE' | 'CUPID') => {
    if (!userId) return;
    try {
      await interactionsApi.sendHeart(userId, receiverId, type);
      alert(`${type === 'LIKE' ? '💖 호감' : '💘 큐피트'}을 보냈습니다!`);
    } catch (error: any) {
      alert(error.message || '전송에 실패했습니다.');
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-slate-400 animate-pulse text-lg">로딩 중...</div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col p-6 max-w-2xl mx-auto">
      {/* 헤더 */}
      <header className="glass-morphism p-6 rounded-2xl mb-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs text-slate-400 mb-1">나의 닉네임</p>
            <h2 className="text-2xl font-bold text-white">{user?.nickname}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">참가자 {participants.length + 1}명</span>
            <div className="bg-accent/20 px-3 py-1 rounded-full border border-accent/30">
              <span className="text-accent text-sm font-medium">참여 중</span>
            </div>
          </div>
        </div>
      </header>

      {/* 실시간 알림 피드 */}
      <section className="flex-1 overflow-y-auto space-y-4 mb-6">
        {/* 호감도 알림 */}
        {notifications.length > 0 && (
          <div className="space-y-2 mb-4">
            <h3 className="text-sm font-semibold text-pink-400 px-1">💘 호감 알림</h3>
            {notifications.map((noti, idx) => (
              <div key={`noti-${idx}`} className="glass-morphism p-3 rounded-xl animate-fade-in border-l-2 border-pink-500">
                <p className="text-sm text-slate-200">
                  <span className="text-pink-400 font-bold">{noti.senderNickname}</span>님이{' '}
                  {noti.type === 'LIKE' ? '💖 호감' : '💘 큐피트'}을 보냈습니다!
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 쪽지 피드 */}
        <h3 className="text-sm font-semibold text-slate-300 px-1">💌 도착한 쪽지</h3>
        {messages.length === 0 ? (
          <div className="text-center py-12 text-slate-500 italic text-sm">
            아직 도착한 쪽지가 없습니다.<br />
            다른 참가자에게 먼저 쪽지를 보내보세요!
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={`msg-${idx}`} className="glass-morphism p-4 rounded-xl animate-fade-in">
              <div className="flex justify-between mb-1">
                <span className="text-accent font-bold text-sm">{msg.senderNickname}</span>
                <span className="text-[10px] text-slate-500">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-slate-200 text-sm">{msg.content}</p>
            </div>
          ))
        )}
      </section>

      {/* 하단 액션 버튼 */}
      <footer className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setShowParticipants(true)}
          className="glass-morphism py-4 rounded-xl text-sm font-medium hover:bg-slate-700/50 transition-all"
        >
          👥 참가자 목록
        </button>
        <button
          onClick={() => { setShowMessageForm(true); setSelectedReceiver(null); }}
          className="bg-accent py-4 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all"
        >
          💌 쪽지 보내기
        </button>
      </footer>

      {/* ===== 참가자 목록 모달 ===== */}
      {showParticipants && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="glass-morphism w-full max-w-md rounded-2xl p-6 animate-fade-in max-h-[70vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">👥 참가자 목록</h3>
              <button onClick={() => setShowParticipants(false)} className="text-slate-400 hover:text-white text-xl">✕</button>
            </div>

            {participants.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">아직 다른 참가자가 없습니다.</p>
            ) : (
              <ul className="space-y-3">
                {participants.map((p) => (
                  <li key={p.id} className="flex items-center justify-between bg-slate-800/50 p-4 rounded-xl">
                    <span className="text-white font-medium">{p.nickname}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSendHeart(p.id, 'LIKE')}
                        className="text-xs bg-pink-500/20 text-pink-400 px-3 py-1.5 rounded-lg hover:bg-pink-500/30 transition-all"
                      >
                        💖 호감
                      </button>
                      <button
                        onClick={() => {
                          setSelectedReceiver(p);
                          setShowParticipants(false);
                          setShowMessageForm(true);
                        }}
                        className="text-xs bg-accent/20 text-accent px-3 py-1.5 rounded-lg hover:bg-accent/30 transition-all"
                      >
                        💌 쪽지
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ===== 쪽지 보내기 모달 ===== */}
      {showMessageForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="glass-morphism w-full max-w-md rounded-2xl p-6 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">💌 쪽지 보내기</h3>
              <button onClick={() => { setShowMessageForm(false); setSelectedReceiver(null); }} className="text-slate-400 hover:text-white text-xl">✕</button>
            </div>

            {/* 받는 사람 선택 */}
            {!selectedReceiver ? (
              <div>
                <p className="text-sm text-slate-400 mb-3">누구에게 보낼까요?</p>
                {participants.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-8">아직 다른 참가자가 없습니다.</p>
                ) : (
                  <ul className="space-y-2">
                    {participants.map((p) => (
                      <li key={p.id}>
                        <button
                          onClick={() => setSelectedReceiver(p)}
                          className="w-full text-left bg-slate-800/50 p-4 rounded-xl hover:bg-slate-700/50 transition-all text-white font-medium"
                        >
                          {p.nickname}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-800/50 p-3 rounded-xl">
                  <span className="text-xs text-slate-400">받는 사람</span>
                  <p className="text-white font-medium">{selectedReceiver.nickname}</p>
                </div>

                <textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="쪽지 내용을 입력하세요..."
                  rows={4}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all resize-none"
                />

                <button
                  onClick={handleSendMessage}
                  disabled={isSending || !messageContent.trim()}
                  className="w-full bg-accent hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50"
                >
                  {isSending ? '전송 중...' : '보내기'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
