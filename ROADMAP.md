# Roadmap de RetroChess

Las fases van en orden: cada una se apoya en la anterior.

## Fase 1: Corregir lo que falla

- [x] Importar las imágenes de las piezas para que aparezcan en el build (`Piece.tsx`)
- [x] Evitar que se pierda el primer clic después de arrastrar una pieza (`GameBoard.tsx`)
- [x] Cancelar bien el arrastre cuando el navegador lo interrumpe (`pointercancel`)
- [x] Ajustar el tamaño del tablero para que quepa en móviles y pantallas bajas (`GameBoardStyles.css`)
- [x] Borrar los restos de la plantilla: `App.css`, `kingsPositions` e imágenes sin usar

**Lista cuando:** `npm run build` y `npm run preview` muestran el juego completo, y se puede jugar con ratón y en móvil.

## Fase 2: Preparar la base

- [x] Instalar Vitest y cubrir las reglas actuales: movimientos, jaque, mate, ahogado y enroque
- [x] Separar las reglas en `src/rules/`, con un archivo por pieza, jugada especial y final de partida
- [x] Mover la ejecución de jugadas de `GameBoard.tsx` a una única acción del store
- [x] Guardar el historial de jugadas (origen, destino, pieza, captura)
- [x] Añadir una acción para reiniciar la partida

**Lista cuando:** los tests pasan y `GameBoard.tsx` solo se ocupa de la interfaz.

## Fase 3: Completar las reglas

- [ ] Promoción del peón, con selector de pieza
- [ ] Captura al paso (necesita la última jugada del historial)
- [ ] Tablas por material insuficiente
- [ ] Tablas por triple repetición
- [ ] Tablas por la regla de los 50 movimientos
- [ ] Tests de cada regla nueva

**Lista cuando:** se puede jugar cualquier partida de principio a fin.

## Fase 4: Mejorar la partida

- [x] Botón de nueva partida
- [ ] Aviso de fin de partida con el resultado y el motivo
- [ ] Resaltar la última jugada y el rey en jaque
- [x] Lista de jugadas en notación algebraica
- [ ] Piezas capturadas
- [ ] Deshacer jugada
- [ ] Rendirse y ofrecer tablas

**Lista cuando:** dos personas pueden jugar varias partidas seguidas sin recargar la página.

## Fase 5: Publicar

- [ ] Reescribir el README con descripción, captura e instrucciones
- [ ] Ejecutar lint, tests y build automáticamente en GitHub Actions
- [ ] Desplegar en un hosting estático (GitHub Pages, Vercel o Netlify)

## Ideas para más adelante

Sin orden ni compromiso:

- Reloj de ajedrez
- Sonidos retro
- Girar el tablero y temas de color
- Guardar la partida en el navegador
- Jugar contra la máquina (por ejemplo, con Stockfish)
- Multijugador en línea (requiere backend)
