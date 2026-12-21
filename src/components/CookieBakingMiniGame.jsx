import { useEffect, useRef, useState } from 'react'
import { Clock3, Coffee, Flame, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import {
  COOKIE_BAKING_CONFIG,
  COOKIE_INGREDIENTS,
  COOKIE_TOPPINGS,
  COOKIE_TYPES,
} from '../config/minigames'

const {
  ordersToWin,
  gameSeconds,
  patienceSeconds,
  patiencePenalty,
  mistakePenalty,
  burnPenalty,
  ovenTickMs,
  ovenProgressPerTick,
  cookieGoldenStart,
  cookieGoldenEnd,
  temperatureTickMs,
  temperatureStep,
  chocolateGoldenStart,
  chocolateGoldenEnd,
} = COOKIE_BAKING_CONFIG

function createOrders() {
  return Array.from({ length: ordersToWin }, (_, index) => ({
    id: `order-${index}`,
    cookie: COOKIE_TYPES[Math.floor(Math.random() * COOKIE_TYPES.length)],
    topping: COOKIE_TOPPINGS[Math.floor(Math.random() * COOKIE_TOPPINGS.length)],
  }))
}

function getStars(score) {
  if (score >= ordersToWin * 145) return 3
  if (score >= ordersToWin * 115) return 2
  return 1
}

function getOrderStatus(order, index, deliveredCount, ovenSlots, bakedCookies, drinkReady) {
  if (index < deliveredCount) return 'Entregado'
  if (ovenSlots.some((slot) => slot?.orderId === order.id)) return 'En el horno'
  if (bakedCookies.some((cookie) => cookie.orderId === order.id)) {
    return drinkReady.some((drink) => drink.orderId === order.id) ? 'Lista para entregar' : 'Galleta lista'
  }
  return 'Pendiente'
}

export default function CookieBakingMiniGame() {
  const [phase, setPhase] = useState('intro')
  const [orders, setOrders] = useState([])
  const [timeLeft, setTimeLeft] = useState(gameSeconds)
  const [patience, setPatience] = useState(patienceSeconds)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [deliveredCount, setDeliveredCount] = useState(0)
  const [selectedIngredients, setSelectedIngredients] = useState([])
  const [doughReady, setDoughReady] = useState(false)
  const [doughOrderId, setDoughOrderId] = useState(null)
  const [ovenSlots, setOvenSlots] = useState([null, null])
  const [bakedCookies, setBakedCookies] = useState([])
  const [temperature, setTemperature] = useState(8)
  const [selectedTopping, setSelectedTopping] = useState(null)
  const [drinkReady, setDrinkReady] = useState([])
  const [feedback, setFeedback] = useState('')
  const [lastOrderPerfect, setLastOrderPerfect] = useState(false)
  const ovenSlotsRef = useRef([null, null])
  const temperatureRef = useRef(8)
  const temperatureDirectionRef = useRef(1)

  useEffect(() => {
    if (phase !== 'playing') return undefined

    const timer = window.setInterval(() => {
      const currentTemperature = temperatureRef.current
      let nextTemperature = currentTemperature + temperatureDirectionRef.current * temperatureStep

      if (nextTemperature >= 100 || nextTemperature <= 0) {
        temperatureDirectionRef.current *= -1
        nextTemperature = Math.max(0, Math.min(100, nextTemperature))
      }

      temperatureRef.current = nextTemperature
      setTemperature(nextTemperature)

      const burnedOrderIds = []
      const nextSlots = ovenSlotsRef.current.map((slot) => {
        if (!slot) return null
        const nextProgress = slot.progress + ovenProgressPerTick

        if (nextProgress >= 100) {
          burnedOrderIds.push(slot.orderId)
          return null
        }

        return { ...slot, progress: nextProgress }
      })

      ovenSlotsRef.current = nextSlots
      setOvenSlots(nextSlots)

      if (burnedOrderIds.length) {
        setTimeLeft((remaining) => Math.max(0, remaining - burnPenalty))
        setCombo(0)
        setFeedback('¡Ups, se quemaron! No pasa nada: prepara otra tanda y sigue con el pedido.')
      }
    }, Math.min(ovenTickMs, temperatureTickMs))

    return () => window.clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing') return undefined

    const timer = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0)
        setPhase('lost')
        return
      }

      setTimeLeft((remaining) => Math.max(0, remaining - 1))

      if (patience <= 1) {
        setPatience(patienceSeconds)
        setTimeLeft((remaining) => Math.max(0, remaining - patiencePenalty))
        setSelectedIngredients([])
        setDoughReady(false)
        setDoughOrderId(null)
        setSelectedTopping(null)
        setCombo(0)
        setFeedback('La comanda necesitaba un respiro. Perdimos unos segundos, pero puedes seguir.')
      } else {
        setPatience((remaining) => remaining - 1)
      }
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [phase, timeLeft, patience])

  const currentOrder = orders[deliveredCount] || null
  const recipeOrder = orders.find((order, index) => (
    index >= deliveredCount
    && !bakedCookies.some((cookie) => cookie.orderId === order.id)
    && !ovenSlots.some((slot) => slot?.orderId === order.id)
  )) || null
  const recipeMatches = recipeOrder
    ? selectedIngredients.length === recipeOrder.cookie.ingredients.length
      && recipeOrder.cookie.ingredients.every((ingredient) => selectedIngredients.includes(ingredient))
    : false
  const currentBakedCookie = currentOrder
    ? bakedCookies.find((cookie) => cookie.orderId === currentOrder.id)
    : null
  const currentDrink = currentOrder
    ? drinkReady.find((drink) => drink.orderId === currentOrder.id)
    : null
  const currentOrderReady = Boolean(currentBakedCookie && currentDrink)

  function startGame() {
    const nextOrders = createOrders()
    ovenSlotsRef.current = [null, null]
    temperatureRef.current = 8
    temperatureDirectionRef.current = 1
    setOrders(nextOrders)
    setTimeLeft(gameSeconds)
    setPatience(patienceSeconds)
    setScore(0)
    setCombo(0)
    setDeliveredCount(0)
    setSelectedIngredients([])
    setDoughReady(false)
    setDoughOrderId(null)
    setOvenSlots([null, null])
    setBakedCookies([])
    setTemperature(8)
    setSelectedTopping(null)
    setDrinkReady([])
    setFeedback('¡A cocinar! Atiende la receta, los hornos y el chocolate al mismo tiempo.')
    setLastOrderPerfect(false)
    setPhase('playing')
  }

  function selectIngredient(ingredientId) {
    if (phase !== 'playing' || doughReady || !recipeOrder) return

    if (!recipeOrder.cookie.ingredients.includes(ingredientId)) {
      setTimeLeft((remaining) => Math.max(0, remaining - mistakePenalty))
      setCombo(0)
      setSelectedIngredients([])
      setFeedback('Esa no iba en esta receta. Mezcla reiniciada, ¡tú puedes!')
      return
    }

    if (selectedIngredients.includes(ingredientId)) return

    const nextIngredients = [...selectedIngredients, ingredientId]
    setSelectedIngredients(nextIngredients)

    if (nextIngredients.length === recipeOrder.cookie.ingredients.length) {
      setDoughReady(true)
      setDoughOrderId(recipeOrder.id)
      setFeedback('¡Receta perfecta! Pon la masa en una ranura libre del horno.')
    }
  }

  function loadOven() {
    if (!doughReady || !doughOrderId) return
    const slotIndex = ovenSlotsRef.current.findIndex((slot) => slot === null)

    if (slotIndex < 0) {
      setFeedback('Los dos hornos están ocupados. Saca una bandeja y vuelve a intentarlo.')
      return
    }

    const nextSlots = [...ovenSlotsRef.current]
    nextSlots[slotIndex] = { orderId: doughOrderId, progress: 0 }
    ovenSlotsRef.current = nextSlots
    setOvenSlots(nextSlots)
    setSelectedIngredients([])
    setDoughReady(false)
    setDoughOrderId(null)
    setFeedback(`Bandeja al horno ${slotIndex + 1}. La siguiente comanda ya está en la mesa.`)
  }

  function takeCookieOut(slotIndex) {
    const slot = ovenSlotsRef.current[slotIndex]
    if (!slot) return

    const quality = slot.progress >= cookieGoldenStart && slot.progress <= cookieGoldenEnd
    const nextSlots = [...ovenSlotsRef.current]
    nextSlots[slotIndex] = null
    ovenSlotsRef.current = nextSlots
    setOvenSlots(nextSlots)
    setBakedCookies((cookies) => [
      ...cookies.filter((cookie) => cookie.orderId !== slot.orderId),
      { orderId: slot.orderId, quality },
    ])
    setFeedback(quality
      ? '¡Dorado perfecto! Esa bandeja suma para una entrega impecable.'
      : slot.progress < cookieGoldenStart
        ? 'Salieron algo suavecitas, pero todavía cuentan para la comanda.'
        : 'Quedaron tostaditas, pero todavía cuentan. ¡A por el siguiente pedido!')
  }

  function chooseTopping(toppingId) {
    if (!currentOrder || currentDrink || phase !== 'playing') return

    if (toppingId !== currentOrder.topping.id) {
      setTimeLeft((remaining) => Math.max(0, remaining - mistakePenalty))
      setCombo(0)
      setSelectedTopping(null)
      setFeedback('Ese topping no era el de la comanda. La taza sigue lista para intentarlo otra vez.')
      return
    }

    setSelectedTopping(toppingId)
    setFeedback('Topping correcto. Espera el punto ideal de temperatura y sirve.')
  }

  function serveHotChocolate() {
    if (!currentOrder || !selectedTopping || currentDrink || phase !== 'playing') return

    const temperatureIsPerfect = temperature >= chocolateGoldenStart && temperature <= chocolateGoldenEnd
    if (!temperatureIsPerfect) {
      setTimeLeft((remaining) => Math.max(0, remaining - 2))
      setFeedback(temperature < chocolateGoldenStart
        ? 'Un poquito más caliente. La barra sigue moviéndose, vuelve a probar.'
        : 'Se calentó de más, pero la taza se recupera. Espera el próximo punto ideal.')
      return
    }

    setDrinkReady((drinks) => [...drinks, { orderId: currentOrder.id, quality: true }])
    setSelectedTopping(null)
    setFeedback('¡Chocolate en su punto! Ya puedes entregar cuando la galleta esté lista.')
  }

  function deliverOrder() {
    if (!currentOrderReady || !currentOrder) return

    const perfect = currentBakedCookie.quality && currentDrink.quality && patience > Math.floor(patienceSeconds / 3)
    const nextCombo = perfect ? combo + 1 : 0
    const points = 100 + (perfect ? 35 + nextCombo * 15 : 0)
    setScore((total) => total + points)
    setCombo(nextCombo)
    setLastOrderPerfect(perfect)
    const nextDeliveredCount = deliveredCount + 1
    setDeliveredCount(nextDeliveredCount)
    if (nextDeliveredCount >= ordersToWin) setPhase('won')
    setPatience(patienceSeconds)
    setSelectedTopping(null)
    setFeedback(perfect ? `¡Entrega perfecta! +${points} puntos · combo x${nextCombo}.` : `¡Pedido entregado! +${points} puntos. Siguiente comanda.`)
  }

  const patiencePercent = (patience / patienceSeconds) * 100
  const temperatureIsPerfect = temperature >= chocolateGoldenStart && temperature <= chocolateGoldenEnd
  const stars = getStars(score)

  return (
    <section className="space-y-3 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3 sm:space-y-4 sm:p-4">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">Minijuego · Arcade</p>
          <h3 className="text-base font-black text-[#241c17]">Horneando galletas 🍪</h3>
        </div>
        {phase === 'playing' && (
          <div className="flex shrink-0 items-center gap-1.5 text-xs font-black">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1 text-[#241c17]">
              <Clock3 className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
            <span className="rounded-full bg-[#3d5c52] px-2 py-1 text-white">{score} pts</span>
          </div>
        )}
      </header>

      {phase === 'intro' && (
        <div className="space-y-3 text-center">
          <p className="text-sm leading-relaxed text-[#5d4e42]">
            Atiende 3 pedidos antes de que se acabe el tiempo. Prepara la receta, vigila los dos hornos y sirve el chocolate en su punto.
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs font-bold text-[#352920]">
            <span className="rounded-xl bg-[#f4f1ea] p-2">🥣 Mesa de recetas</span>
            <span className="rounded-xl bg-[#f4f1ea] p-2">🔥 Dos hornos</span>
            <span className="rounded-xl bg-[#f4f1ea] p-2">☕ Chocolate</span>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="w-full rounded-xl bg-[#b83b36] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#a3312c] active:scale-[0.98]"
          >
            ¡Abrir la cocina!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-3">
          <section className="space-y-2 rounded-xl border border-[#e3dcd0] bg-[#f8f5ef] p-2.5" aria-label="Cola de pedidos">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#6d5d50]">Comandas</h4>
              <span className="text-xs font-bold text-[#352920]">Combo x{combo} · {deliveredCount}/{ordersToWin}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {orders.map((order, index) => {
                const orderStatus = getOrderStatus(order, index, deliveredCount, ovenSlots, bakedCookies, drinkReady)
                const isActive = index === deliveredCount
                return (
                  <div key={order.id} className={`min-w-0 rounded-lg border p-1.5 ${isActive ? 'border-[#b83b36] bg-white' : index < deliveredCount ? 'border-[#a3ad93] bg-[#e8eddf]' : 'border-[#e3dcd0] bg-white/70'}`}>
                    <p className="truncate text-[10px] font-extrabold text-[#352920]">#{index + 1} {order.cookie.emoji} {order.topping.emoji}</p>
                    <p className="truncate text-[9px] text-[#6d5d50]">{order.cookie.name} · {order.topping.name}</p>
                    <p className="truncate text-[9px] font-bold text-[#3d5c52]">{orderStatus}</p>
                  </div>
                )
              })}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#e3dcd0]" role="progressbar" aria-label="Paciencia de la comanda actual" aria-valuemin={0} aria-valuemax={patienceSeconds} aria-valuenow={patience}>
              <div className={`h-full rounded-full transition-[width] duration-300 ${patiencePercent < 30 ? 'bg-[#b83b36]' : 'bg-[#a3ad93]'}`} style={{ width: `${patiencePercent}%` }} />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
            <section className="space-y-2 rounded-xl border border-[#d8c3a6] bg-[#fbf6ed] p-2.5" aria-label="Mesa de recetas">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#704a3b]">🥣 Mesa de recetas</h4>
                {recipeOrder && <span className="text-[10px] font-bold text-[#6d5d50]">Pedido #{orders.indexOf(recipeOrder) + 1}</span>}
              </div>
              {recipeOrder ? (
                <>
                  <p className="text-xs text-[#5d4e42]">Prepara: <strong>{recipeOrder.cookie.emoji} {recipeOrder.cookie.name}</strong></p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COOKIE_INGREDIENTS.map((ingredient) => {
                      const selected = selectedIngredients.includes(ingredient.id)
                      const required = recipeOrder.cookie.ingredients.includes(ingredient.id)
                      return (
                        <button
                          key={ingredient.id}
                          type="button"
                          onClick={() => selectIngredient(ingredient.id)}
                          disabled={doughReady}
                          className={`min-h-10 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition active:scale-95 disabled:cursor-default ${selected ? 'border-[#3d5c52] bg-[#e8eddf] text-[#283329]' : 'border-[#e3dcd0] bg-white text-[#352920] hover:border-[#b83b36]'}`}
                          aria-pressed={selected}
                          aria-label={`${ingredient.name}${required ? ', necesario' : ''}`}
                        >
                          {ingredient.emoji} {ingredient.name}
                        </button>
                      )
                    })}
                  </div>
                  {doughReady ? (
                    <button type="button" onClick={loadOven} className="w-full rounded-lg bg-[#704a3b] px-2 py-2 text-xs font-extrabold text-white hover:bg-[#5e3e32]">
                      Poner masa en horno
                    </button>
                  ) : (
                    <p className="text-[10px] text-[#6d5d50]">Ingredientes: {selectedIngredients.length}/{recipeOrder.cookie.ingredients.length}</p>
                  )}
                </>
              ) : (
                <p className="text-xs text-[#6d5d50]">Todas las masas están en proceso.</p>
              )}
            </section>

            <section className="space-y-2 rounded-xl border border-[#e49c63] bg-[#fff7ed] p-2.5" aria-label="Hornos">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#8a4c26]">🔥 Hornos · 2 bandejas</h4>
              <div className="space-y-2">
                {ovenSlots.map((slot, index) => {
                  const order = orders.find((item) => item.id === slot?.orderId)
                  const golden = slot && slot.progress >= cookieGoldenStart && slot.progress <= cookieGoldenEnd
                  const burnt = slot && slot.progress > cookieGoldenEnd
                  return (
                    <div key={index} className="space-y-1.5 rounded-lg border border-[#ead8c7] bg-white p-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#5d4e42]">
                        <span>Bandeja {index + 1} {order ? `${order.cookie.emoji} #${orders.indexOf(order) + 1}` : ''}</span>
                        <span>{slot ? `${Math.min(100, Math.round(slot.progress))}%` : 'Vacía'}</span>
                      </div>
                      <div className="relative h-3 overflow-hidden rounded-full bg-[#eee8dd]">
                        {slot && <div className="absolute inset-y-0 bg-[#a3ad93]/80" style={{ left: `${cookieGoldenStart}%`, width: `${cookieGoldenEnd - cookieGoldenStart}%` }} />}
                        {slot && <div className={`absolute inset-y-0 left-0 rounded-full ${burnt ? 'bg-[#704a3b]' : 'bg-[#e2a04b]'}`} style={{ width: `${Math.min(100, slot.progress)}%` }} />}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[9px] font-bold ${golden ? 'text-[#3d5c52]' : burnt ? 'text-[#704a3b]' : 'text-[#6d5d50]'}`}>
                          {slot ? golden ? '¡Doradita!' : burnt ? 'Muy tostada' : 'Horneando' : 'Lista para usar'}
                        </span>
                        {slot && <button type="button" onClick={() => takeCookieOut(index)} className="rounded-md bg-[#b83b36] px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-[#a3312c]">Sacar</button>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="space-y-2 rounded-xl border border-[#c8a9a0] bg-[#fbf2ef] p-2.5" aria-label="Estación de chocolate caliente">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#704a3b]">☕ Chocolate caliente</h4>
                {currentOrder && <span className="text-[10px] font-bold text-[#6d5d50]">#{deliveredCount + 1}</span>}
              </div>
              {currentOrder ? (
                <>
                  <div className="relative h-6 overflow-hidden rounded-full border border-[#cfc4b4] bg-[#e8e1d8]" role="progressbar" aria-label="Temperatura del chocolate" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(temperature)}>
                    <div className="absolute inset-y-0 bg-[#a3ad93]/80" style={{ left: `${chocolateGoldenStart}%`, width: `${chocolateGoldenEnd - chocolateGoldenStart}%` }} />
                    <div className="absolute inset-y-0 w-1.5 rounded-full bg-[#704a3b] shadow" style={{ left: `calc(${temperature}% - 3px)` }} />
                  </div>
                  <p className={`text-[10px] font-bold ${temperatureIsPerfect ? 'text-[#3d5c52]' : 'text-[#6d5d50]'}`}>
                    {currentDrink ? 'Chocolate servido ✓' : temperatureIsPerfect ? '¡Temperatura perfecta!' : 'La temperatura está cambiando…'}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {COOKIE_TOPPINGS.map((topping) => (
                      <button
                        key={topping.id}
                        type="button"
                        onClick={() => chooseTopping(topping.id)}
                        disabled={Boolean(currentDrink)}
                        aria-pressed={selectedTopping === topping.id}
                        className={`min-h-10 rounded-lg border px-1 py-1 text-[9px] font-bold disabled:cursor-default ${selectedTopping === topping.id ? 'border-[#704a3b] bg-[#ead8c7]' : 'border-[#e3dcd0] bg-white hover:border-[#b83b36]'}`}
                      >
                        {topping.emoji} {topping.name}
                      </button>
                    ))}
                  </div>
                  {!currentDrink && <button type="button" onClick={serveHotChocolate} disabled={!selectedTopping} className="w-full rounded-lg bg-[#704a3b] px-2 py-2 text-xs font-extrabold text-white hover:bg-[#5e3e32] disabled:cursor-not-allowed disabled:opacity-45">Servir chocolate</button>}
                  {currentOrderReady && <button type="button" onClick={deliverOrder} className="w-full rounded-lg bg-[#3d5c52] px-2 py-2 text-xs font-extrabold text-white hover:bg-[#314b43]">Entregar comanda ✓</button>}
                  <div className="flex items-center justify-between rounded-lg bg-white/75 px-2 py-1 text-[10px] font-bold text-[#5d4e42]">
                    <span>Pedido: {currentOrder.topping.emoji} {currentOrder.topping.name}</span>
                    <span>{currentBakedCookie ? '🍪 lista' : '🍪 pendiente'}</span>
                  </div>
                </>
              ) : <p className="text-xs text-[#6d5d50]">Sin pedidos activos.</p>}
            </section>
          </div>

          <p className="min-h-8 rounded-lg bg-[#f8f5ef] px-2.5 py-2 text-center text-xs font-semibold text-[#5d4e42]" aria-live="polite">{feedback}</p>
        </div>
      )}

      {(phase === 'won' || phase === 'lost') && (
        <div className="space-y-3 rounded-xl bg-[#f8f5ef] p-4 text-center animate-[fade-in_500ms_ease-out_both]" role="status">
          <Trophy className={`mx-auto h-10 w-10 ${phase === 'won' ? 'text-[#b88736]' : 'text-[#6d5d50]'}`} />
          <h4 className="text-lg font-black text-[#241c17]">{phase === 'won' ? '¡Cocina completada!' : '¡Se acabó el tiempo!'}</h4>
          <p className="text-sm font-bold text-[#352920]">Puntaje: {score} · {deliveredCount}/{ordersToWin} pedidos</p>
          <p className="text-2xl" aria-label={`${stars} estrellas`}>{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</p>
          {phase === 'won' && <p className="text-base font-bold text-[#3d5c52]">mensaje de plantilla</p>}
          <button type="button" onClick={startGame} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3d5c52] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#314b43]">
            <RotateCcw className="h-4 w-4" />
            Volver a jugar
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <p className="flex items-center justify-center gap-1 text-center text-[10px] text-[#6d5d50]">
          <Flame className="h-3.5 w-3.5" /> Entregas perfectas seguidas aumentan el combo · {lastOrderPerfect ? '¡racha perfecta!' : 'consigue 3 pedidos'}
          <Coffee className="h-3.5 w-3.5" />
        </p>
      )}
    </section>
  )
}