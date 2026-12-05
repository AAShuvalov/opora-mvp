import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, ShieldCheck, Video, CheckCircle2,
  UserPlus, X, Loader2
} from 'lucide-react';

// ВСТАВЬТЕ СЮДА ВАШУ ССЫЛКУ ИЗ APPS SCRIPT (вида https://script.google.com/macros/s/.../exec)
const API_URL = 'https://script.google.com/macros/s/AKfycbwiLWMXm-YP4nYkOjjQQBflCfzmnRwxz65zGRB8UVW9AGQPUJ0FPTvkfxuLh64-Gh1IpA/exec';

const parseList = (val) =>
  String(val || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function App() {
  const [tab, setTab] = useState('catalog'); // 'catalog' | 'apply'
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Фильтры
  const [query, setQuery] = useState('');
  const [selectedAudience, setSelectedAudience] = useState('Все');
  const [selectedFormat, setSelectedFormat] = useState('Все');
  const [maxPrice, setMaxPrice] = useState(10000);

  // Модальные окна
  const [activeSpec, setActiveSpec] = useState(null);
  const [bookingSpec, setBookingSpec] = useState(null);

  // Загрузка одобренных специалистов из Google Таблицы
  useEffect(() => {
    if (!API_URL || API_URL.includes('ВАША_ССЫЛКА')) {
      setError('Укажите ссылку API_URL в начале файла src/App.jsx');
      setLoading(false);
      return;
    }

    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        const list = (data.specialists || []).map((item) => ({
          ...item,
          formatsList: parseList(item.formats),
          audienceList: parseList(item.audience),
          methodsList: parseList(item.methods),
          topicsList: parseList(item.topics),
          priceNum: Number(item.price) || 0,
        }));
        setSpecialists(list);
      })
      .catch(() => setError('Не удалось загрузить данные из таблицы. Проверьте права доступа веб-приложения («Все»).'))
      .finally(() => setLoading(false));
  }, []);

  const filteredSpecialists = useMemo(() => {
    return specialists.filter((s) => {
      const q = query.toLowerCase();
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.topics.toLowerCase().includes(q) ||
        s.methods.toLowerCase().includes(q);

      const matchAudience =
        selectedAudience === 'Все' || s.audienceList.includes(selectedAudience);
      const matchFormat =
        selectedFormat === 'Все' || s.formatsList.includes(selectedFormat);
      const matchPrice = s.priceNum <= maxPrice;

      return matchQuery && matchAudience && matchFormat && matchPrice;
    });
  }, [specialists, query, selectedAudience, selectedFormat, maxPrice]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Шапка */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white font-bold">
              О
            </div>
            <div>
              <div className="font-semibold leading-tight">Опора</div>
              <div className="text-xs text-slate-500">Каталог проверенных психологов</div>
            </div>
          </div>

          <nav className="flex gap-2">
            <button
              onClick={() => setTab('catalog')}
              className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                tab === 'catalog'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Подобрать психолога
            </button>
            <button
              onClick={() => setTab('apply')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                tab === 'apply'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Стать специалистом
            </button>
          </nav>
        </div>
      </header>

      {tab === 'catalog' ? (
        <main className="mx-auto max-w-6xl px-4 py-8">
          {/* Заголовок */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold sm:text-3xl">
              Подберите специалиста с подтверждённым образованием
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Без непрозрачных алгоритмов: смотрите видеовизитки, сравнивайте методы и записывайтесь напрямую.
            </p>
          </div>

          {/* Панель фильтров */}
          <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Запрос, метод или имя..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={selectedAudience}
              onChange={(e) => setSelectedAudience(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            >
              <option value="Все">Кому: Все</option>
              <option value="Взрослые">Взрослые</option>
              <option value="Подростки">Подростки</option>
              <option value="Родители">Родители</option>
              <option value="Семьи">Семьи</option>
            </select>

            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            >
              <option value="Все">Формат: Любой</option>
              <option value="Онлайн">Онлайн</option>
              <option value="Очно">Очно</option>
            </select>

            <div className="flex flex-col justify-center">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Бюджет до:</span>
                <span className="font-semibold text-slate-900">{maxPrice.toLocaleString()} ₽</span>
              </div>
              <input
                type="range"
                min={1500}
                max={10000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-1 accent-teal-600"
              />
            </div>
          </div>

          {/* Состояния загрузки / ошибки / карточки */}
          {loading ? (
            <div className="flex items-center justify-center py-20 text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" />
              Загружаем специалистов из базы...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              {error}
            </div>
          ) : filteredSpecialists.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              По выбранным фильтрам специалистов пока не найдено. Попробуйте смягчить условия поиска.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredSpecialists.map((spec) => (
                <div
                  key={spec.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <img
                        src={spec.photo_url || 'https://placehold.co/120x120?text=Photo'}
                        alt={spec.name}
                        className="h-16 w-16 rounded-2xl object-cover bg-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate font-semibold text-slate-900">{spec.name}</h3>
                          <ShieldCheck className="h-4 w-4 shrink-0 text-teal-600" title="Диплом проверен" />
                        </div>
                        <p className="text-xs text-slate-500">{spec.role}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs text-slate-600">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5">
                            Опыт {spec.experience_years} лет
                          </span>
                          <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-700">
                            {spec.priceNum.toLocaleString()} ₽
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-3 text-sm text-slate-600">{spec.about}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {spec.topicsList.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-slate-200 px-2 py-0.5 text-xs text-slate-600"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                    <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => setBookingSpec(spec)}
                      className="w-full rounded-xl bg-teal-600 px-3 py-2 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      Оставить заявку
                    </button>

                    <button
                      onClick={() => setActiveSpec(spec)}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Подробнее об образовании и видеовизитке →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      ) : (
        <ApplyForm apiUrl={API_URL} />
      )}

      {/* Модальное окно анкеты специалиста */}
      {activeSpec && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activeSpec.photo_url}
                  alt={activeSpec.name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <h2 className="text-lg font-bold">{activeSpec.name}</h2>
                  <p className="text-xs text-slate-500">{activeSpec.role}</p>
                </div>
              </div>
              <button onClick={() => setActiveSpec(null)} className="rounded-lg p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <p>{activeSpec.about}</p>
              <div>
                <span className="font-semibold">Методы:</span> {activeSpec.methods}
              </div>
              <div>
                <span className="font-semibold">Форматы:</span> {activeSpec.formats}
              </div>
              <div>
                <span className="font-semibold">Аудитория:</span> {activeSpec.audience}
              </div>
              {activeSpec.video_url && (
                <a
                  href={activeSpec.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200"
                >
                  <Video className="h-4 w-4 text-teal-600" />
                  Смотреть видеовизитку специалиста
                </a>
              )}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => {
                  const s = activeSpec;
                  setActiveSpec(null);
                  setBookingSpec(s);
                }}
                className="flex-1 rounded-xl bg-teal-600 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
              >
                Записаться ({activeSpec.priceNum.toLocaleString()} ₽)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно записи клиента */}
      {bookingSpec && (
        <BookingModal
          spec={bookingSpec}
          apiUrl={API_URL}
          onClose={() => setBookingSpec(null)}
        />
      )}
    </div>
  );
}

function BookingModal({ spec, apiUrl, onClose }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) return;
    setSending(true);
    try {
      await fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors', // Apps Script требует no-cors при отправке с фронтенда
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'client',
          name,
          contact,
          specialist_name: spec.name,
          message,
        }),
      });
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Запись к специалисту</h3>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
            <h4 className="mt-3 font-semibold">Заявка отправлена!</h4>
            <p className="mt-1 text-sm text-slate-600">
              Мы передали ваш контакт специалисту ({spec.name}). Ожидайте сообщения в ближайшее время.
            </p>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-medium text-white"
            >
              Вернуться в каталог
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Специалист: <span className="font-semibold text-slate-900">{spec.name}</span> •{' '}
              {spec.priceNum.toLocaleString()} ₽
            </div>

            <input
              required
              placeholder="Ваше имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <input
              required
              placeholder="Telegram (@username) или телефон"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <textarea
              rows={3}
              placeholder="Кратко опишите запрос и удобное время (необязательно)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />

            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-teal-600"
              />
              <span>Согласен(на) на обработку персональных данных для связи по заявке</span>
            </label>

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {sending ? 'Отправляем...' : 'Отправить заявку'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ApplyForm({ apiUrl }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) return;
    setSending(true);
    try {
      await fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'specialist',
          name,
          contact,
          specialist_name: role,
          message,
        }),
      });
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold">Присоединиться к каталогу «Опора»</h2>
        <p className="mt-1 text-sm text-slate-600">
          Мы размещаем только специалистов с профильным высшим образованием или профессиональной переподготовкой.
        </p>

        {sent ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
            <h3 className="mt-3 font-semibold">Анкета получена</h3>
            <p className="mt-1 text-sm text-slate-600">
              Мы проверим данные и свяжемся с вами для подтверждения дипломов и публикации карточки.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              required
              placeholder="ФИО полностью"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <input
              required
              placeholder="Telegram (@username) или телефон для связи"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <input
              required
              placeholder="Специализация, опыт и стоимость сессии (например: КПТ-психолог, 5 лет, 3500 ₽)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />
            <textarea
              required
              rows={4}
              placeholder="Образование (ВУЗ / переподготовка), основные методы и ссылки на соцсети или портфолио"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
            />

            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-teal-600"
              />
              <span>Согласен(на) на обработку персональных данных и проверку документов об образовании</span>
            </label>

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {sending ? 'Отправляем...' : 'Отправить заявку на модерацию'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
