const { checkAllPlayers } = require('./bilibili');

(async () => {
  try {
    const res = await checkAllPlayers();
    const liveList = res.players
      .filter((p) => p.isLive)
      .map((p) => ({
        id: p.id,
        name: p.name,
        animalName: p.animalName,
        roomId: p.roomId,
        title: p.title,
        online: p.online,
        liveUrl: p.liveUrl,
        currentSessionMinutes: Math.floor(p.stats.currentSessionSeconds / 60),
        totalMinutes: Math.floor(p.stats.totalSeconds / 60)
      }));

    console.log(
      JSON.stringify(
        {
          checkedAt: new Date(res.checkedAt).toLocaleString('zh-CN', { hour12: false }),
          apiError: res.apiError,
          liveCount: res.liveCount,
          livePlayers: liveList,
          newlyLive: res.newlyLive
        },
        null,
        2
      )
    );
  } catch (err) {
    console.error(JSON.stringify({ error: err.message }));
    process.exit(1);
  }
})();
