export default function VintageMotif({ motif, isLarge }) {
  switch (motif) {
    case 'sleigh':
      return <span className="text-3xl sm:text-4xl select-none">🛷</span>
    case 'mittens':
      return <span className="text-2xl sm:text-3xl select-none">🧤</span>
    case 'starburst':
      return <span className="text-2xl sm:text-3xl select-none">✳️</span>
    case 'reindeer-blue':
      return <span className="text-4xl sm:text-5xl select-none">🦌</span>
    case 'bell':
      return <span className="text-2xl sm:text-3xl select-none">🔔</span>
    case 'parcel':
      return <span className="text-2xl sm:text-3xl select-none">📦</span>
    case 'snowman':
      return <span className="text-4xl sm:text-5xl select-none">⛄</span>
    case 'shooting-star':
      return <span className="text-2xl sm:text-3xl select-none">🌠</span>
    case 'snowman-mini':
      return <span className="text-3xl sm:text-4xl select-none">☃️</span>
    case 'santa-face':
      return <span className="text-2xl sm:text-3xl select-none">🎅</span>
    case 'pine-line':
      return <span className="text-2xl sm:text-3xl select-none">🌲</span>
    case 'deer-cute':
      return <span className="text-3xl sm:text-4xl select-none">🦌✨</span>
    case 'hoho-stack':
      return (
        <div className="font-black tracking-tighter text-lg sm:text-2xl leading-none text-[#f4a4b8] select-none text-center">
          <div>HO</div>
          <div>HO</div>
          <div>HO</div>
        </div>
      )
    case 'gingerbread':
      return <span className="text-2xl sm:text-3xl select-none">🍪</span>
    case 'cat-hat':
      return <span className="text-3xl sm:text-4xl select-none">🐱🎄</span>
    case 'bow':
      return <span className="text-2xl sm:text-3xl select-none">🎀</span>
    case 'ornament-ball':
      return <span className="text-2xl sm:text-3xl select-none">🔮</span>
    case 'sparkle-star':
      return <span className="text-2xl sm:text-3xl select-none">✦</span>
    case 'snow-dots':
      return <span className="text-2xl sm:text-3xl select-none">❄️</span>
    case 'two-deers':
      return <span className="text-3xl sm:text-4xl select-none">🦌 🦌</span>
    case 'candy-pair':
      return <span className="text-2xl sm:text-3xl select-none">🍬</span>
    case 'tree-white':
      return <span className="text-2xl sm:text-3xl select-none">🎄</span>
    case 'stocking':
      return <span className="text-2xl sm:text-3xl select-none">🧦</span>
    case 'feliz-navidad':
      return (
        <div className="flex flex-col items-center justify-center text-center gap-1 select-none px-2">
          <span className={isLarge ? 'text-6xl sm:text-7xl' : 'text-3xl sm:text-4xl'}>🎅</span>
          <span
            className={`font-serif italic font-bold leading-tight drop-shadow-[0_2px_2px_rgba(53,41,32,0.35)] ${
              isLarge ? 'text-[26px] sm:text-3xl text-[#fff6d8]' : 'text-base sm:text-lg text-[#352920]'
            }`}
          >
            Feliz Navidad
          </span>
        </div>
      )
    case 'three-months':
      return (
        <div className="flex flex-col items-center justify-center gap-1 select-none px-2">
          <div className="flex items-center gap-1.5 text-2xl sm:text-3xl">
            <span>𓆩❤︎𓆪</span>
            <span>≽^• ˕ • ྀི≼</span>
            <span>𓆩❤︎𓆪</span>
          </div>
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-[#b83b36] text-[#fff9f2] shadow-2xs">
            3 meses juntos
          </span>
        </div>
      )
    case 'christmas-eve':
      return (
        <div className="flex max-w-full flex-col items-center justify-center text-center select-none px-2">
          <div className="flex items-center gap-1">
            <span className="text-lg sm:text-2xl drop-shadow-md">🌙</span>
            <span className="text-lg sm:text-2xl drop-shadow-md">🎄</span>
          </div>
          <span className="mt-0.5 font-serif italic font-bold leading-tight text-white text-xs sm:text-base drop-shadow-[0_2px_2px_rgba(53,41,32,0.35)] whitespace-nowrap">
            Nochebuena
          </span>
        </div>
      )
    default:
      return <span className="text-2xl sm:text-3xl select-none">✨</span>
  }
}