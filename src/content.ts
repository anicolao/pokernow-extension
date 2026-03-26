console.log('PokerNow Balance Sheet MVP loaded');

interface PlayerState {
    name: string;
    initialStack: number;
    currentStack: number;
    net: number;
}

const players = new Map<string, PlayerState>();

// 1. Create the Overlay UI
const overlay = document.createElement('div');
overlay.id = 'pokernow-balance-sheet';
Object.assign(overlay.style, {
    position: 'fixed',
    top: '10px',
    right: '10px',
    width: '300px',
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    color: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '14px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
    borderRadius: '8px',
    zIndex: '9999',
    padding: '16px',
    pointerEvents: 'auto',
    border: '1px solid #334155'
});

const header = document.createElement('h2');
header.textContent = 'Balance Sheet';
Object.assign(header.style, {
    margin: '0 0 12px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    borderBottom: '1px solid #334155',
    paddingBottom: '8px'
});
overlay.appendChild(header);

const tableContainer = document.createElement('div');
overlay.appendChild(tableContainer);

document.body.appendChild(overlay);

function parseNumber(str: string): number {
    return parseFloat(str.replace(/[^0-9.-]+/g, "")) || 0;
}

function updateBalanceSheet() {
    const playerNodes = document.querySelectorAll('.table-player');

    if (playerNodes.length === 0) {
        renderTable();
        return;
    }

    playerNodes.forEach(node => {
        // Attempt to parse names and stacks
        const nameNode = node.querySelector('.table-player-name');
        const stackNode = node.querySelector('.table-player-stack');

        if (!nameNode || !stackNode) return;

        // Sometimes names have 'Dealer' text or other spans, so textContent is best, then trim
        const name = nameNode.textContent?.trim() || 'Unknown';
        const stackStr = stackNode.textContent?.trim() || '0';
        const currentStack = parseNumber(stackStr);

        if (!players.has(name)) {
            players.set(name, {
                name,
                initialStack: currentStack,
                currentStack: currentStack,
                net: 0
            });
        } else {
            const state = players.get(name)!;
            state.currentStack = currentStack;
            state.net = currentStack - state.initialStack;
        }
    });

    renderTable();
}

function renderTable() {
    if (players.size === 0) {
        tableContainer.innerHTML = '<div style="color: #94a3b8; font-style: italic;">Waiting for players...</div>';
        return;
    }

    let html = `
    <table style="width: 100%; text-align: left; border-collapse: collapse;">
      <thead>
        <tr style="color: #94a3b8; font-size: 12px; border-bottom: 1px solid #334155;">
          <th style="padding-bottom: 4px;">Player</th>
          <th style="padding-bottom: 4px; text-align: right;">Stack</th>
          <th style="padding-bottom: 4px; text-align: right;">Net</th>
        </tr>
      </thead>
      <tbody>
  `;

    for (const [name, state] of players.entries()) {
        const netColor = state.net > 0 ? '#4ade80' : state.net < 0 ? '#f87171' : '#f8fafc';
        const netSign = state.net > 0 ? '+' : '';
        html += `
      <tr>
        <td style="padding: 4px 0;">${name}</td>
        <td style="padding: 4px 0; text-align: right;">${state.currentStack}</td>
        <td style="padding: 4px 0; text-align: right; color: ${netColor}">${netSign}${state.net}</td>
      </tr>
    `;
    }

    html += `
      </tbody>
    </table>
  `;

    tableContainer.innerHTML = html;
}

// Update immediately then every 2 seconds
updateBalanceSheet();
setInterval(updateBalanceSheet, 2000);
