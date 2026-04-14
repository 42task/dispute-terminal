<template>
  <div class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">DON&apos;T PANIC</p>
        <h1>Dispute Terminal</h1>
        <p class="subtitle">把分歧交给机器，免得会议继续伤害大家。</p>
      </div>
      <RouterLink class="terminal-button" to="/create">发起新分歧</RouterLink>
    </header>

    <RouterView />
  </div>
</template>
