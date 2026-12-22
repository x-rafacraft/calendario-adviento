import {
  Gamepad2,
  Image as ImageIcon,
  Lock,
  Mail,
  Music,
  Ticket,
} from 'lucide-react'
import { COLLAGE_TILES, TONE_CLASSES } from '../../config/calendarLayout'
import VintageMotif from '../VintageMotif'

function DayTypeIcon({ type, isOpened }) {
  if (!isOpened) return <span className="text-[11px] leading-none select-none">✨</span>

  switch (type) {
    case 'photo':
      return <ImageIcon className="w-3.5 h-3.5" />
    case 'audio':
      return <Music className="w-3.5 h-3.5" />
    case 'voucher':
      return <Ticket className="w-3.5 h-3.5" />
    case 'game':
      return <Gamepad2 className="w-3.5 h-3.5" />
    default:
      return <Mail className="w-3.5 h-3.5" />
  }
}

export default function CalendarGrid({ days, loading, isDayUnlocked, onOpenDay }) {
  const daysByNumber = new Map(days.map((day) => [day.day_number, day]))

  return (
    <main className="lg:col-span-9">
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-2.5">
          {Array.from({ length: 25 }, (_, index) => (
            <div key={index} className="h-24 rounded-2xl bg-[#e7e1d6] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-6 grid-flow-dense auto-rows-24 sm:auto-rows-27 lg:auto-rows-29 gap-2 sm:gap-2.5">
          {COLLAGE_TILES.map(([dayNum, spanClasses, tone, motif, numPos, isLarge]) => {
            const day = daysByNumber.get(dayNum)
            if (!day) return null

            const unlocked = isDayUnlocked(day)
            const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.sand

            return (
              <button
                key={day.day_number}
                onClick={() => onOpenDay(day)}
                disabled={!unlocked}
                className={`group relative overflow-hidden rounded-2xl p-2.5 sm:p-3 border flex flex-col justify-between transition-all h-full ${spanClasses} ${toneClass} ${
                  unlocked
                    ? 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
                    : 'opacity-80 cursor-not-allowed'
                }`}
              >
                <div className="relative z-10 w-full flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full transition-colors ${
                      !unlocked
                        ? 'bg-black/10'
                        : day.is_opened
                          ? 'bg-[#dcd7cd]/90 text-[#595249] border border-[#c7c0b4]'
                          : 'bg-[#3c8d5c] text-[#fffdf9] border border-[#2f754a] shadow-2xs'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <DayTypeIcon type={day.surprise_type} isOpened={day.is_opened} />
                        <span>{day.is_opened ? 'Abierto' : 'Listo'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>{day.day_number} Dic</span>
                      </>
                    )}
                  </span>

                  {numPos === 'top-right' && (
                    <span className="text-xl sm:text-2xl font-black leading-none">
                      {day.day_number}
                    </span>
                  )}
                </div>

                {numPos === 'top-left' && (
                  <div className="w-full flex justify-start">
                    <span className="text-xl sm:text-2xl font-black leading-none">
                      {day.day_number}
                    </span>
                  </div>
                )}

                <div className="relative z-10 my-auto flex items-center justify-center">
                  <VintageMotif motif={motif} isLarge={isLarge} />
                </div>

                <div className="relative z-10 w-full flex items-end justify-between gap-1.5">
                  {numPos === 'bottom-left' && (
                    <span className="text-xl sm:text-2xl font-black leading-none shrink-0">
                      {day.day_number}
                    </span>
                  )}

                  <span className="text-[11px] font-semibold truncate opacity-85 text-left flex-1">
                    {unlocked ? day.title : ''}
                  </span>

                  {numPos === 'bottom-right' && (
                    <span
                      className={`font-black leading-none shrink-0 ${
                        isLarge
                          ? 'absolute bottom-2 right-2 z-10 text-3xl sm:bottom-3 sm:right-3 sm:text-4xl lg:static lg:text-4xl'
                          : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {day.day_number}
                    </span>
                  )}
                </div>

                {dayNum === 25 && (
                  <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
                    {[
                      ['12%', '0%', '4.8s', '0.4s'],
                      ['28%', '12%', '5.6s', '1.8s'],
                      ['46%', '-8%', '4.4s', '0.9s'],
                      ['61%', '8%', '6.2s', '2.4s'],
                      ['78%', '-12%', '5.1s', '1.2s'],
                      ['88%', '18%', '5.8s', '3.1s'],
                      ['36%', '-18%', '6.4s', '3.8s'],
                      ['68%', '-3%', '4.9s', '2.8s'],
                    ].map(([left, top, duration, delay], index) => (
                      <span
                        key={index}
                        className="christmas-star absolute text-[7px] text-[#fff2bd]/75 sm:text-[9px]"
                        style={{ left, top, animationDuration: duration, animationDelay: delay }}
                      >
                        ✦
                      </span>
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}
    </main>
  )
}