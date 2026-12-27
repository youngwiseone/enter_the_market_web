export function createGameplayRuntimeController(deps) {
  const {
    state,
    buyItemAction,
    purchaseFixedPriceItemAction,
    purchaseDecorationAction,
    sellItemAction,
    purchaseCosmeticAction,
    selectCosmeticAction,
    applyThemeAction,
    mineGridTileAction,
    waterGridTileAction,
    purchaseAndPlaceSelectedAction,
    harvestPlantAction,
    produceForLevelAction,
    addResourceToInventoryAction,
    generateNewsEventsAction,
    generateNewsEventsForState,
    defaultNewsEvents,
    isShopItemUnlocked,
    addMessage,
    getFreePurchaseCount,
    consumeFreePurchases,
    registerDayAction,
    updateNetWorth,
    evaluateGoals,
    saveState,
    renderAll,
    pulseHud,
    getHudCenters,
    spawnFloatingText,
    registerSaleEvent,
    registerItemSalePressure,
    consumeEnergy,
    farmSecondaryId,
    getActiveFarmMiningEnergyCost,
    getPlantGrowthState,
    getXpToNextLevel,
    awardPlayerXp,
    xpRewards,
    getTileCenter,
    getGridActionFxTargets,
    spawnBurst,
    spawnRing,
    triggerFxClass,
    showXpGainFeedback,
    selectedShopItemIdGetter,
    selectedGridCellIndexGetter,
    selectedGridCellIndexSetter,
    getGridRarity,
    assignGridRarity,
    getRarityMultiplier,
    getActiveFarmSellMultiplier,
    spawnCoinTravel,
    spawnCoinsForSaleValue,
    playSellItemsToButton,
    guidedFlags,
    getBulkSelectedGridInsightData,
    sellBulkSelectedGridItems,
    getSelectedGridItemInsightData,
    showDaySummaryModal,
    clearGridSelection,
    setMessageJustEmitted,
    saveToStorage
  } = deps;

  function buyItem(itemId, quantity) {
    buyItemAction({
      state,
      itemId,
      quantity,
      isShopItemUnlocked,
      addMessage,
      getFreePurchaseCount,
      consumeFreePurchases,
      registerDayAction,
      updateNetWorth,
      evaluateGoals,
      saveState,
      renderAll,
      pulseHud,
      getHudCenters,
      spawnFloatingText
    });
  }

  function sellItem(itemId, quantity) {
    sellItemAction({
      state,
      itemId,
      quantity,
      registerDayAction,
      registerSaleEvent,
      registerItemSalePressure,
      updateNetWorth,
      evaluateGoals,
      saveState,
      addMessage,
      renderAll,
      pulseHud,
      getHudCenters,
      spawnFloatingText
    });
  }

  function buyFixedPriceItem(itemId) {
    purchaseFixedPriceItemAction({
      state,
      itemId,
      isShopItemUnlocked,
      registerDayAction,
      updateNetWorth,
      evaluateGoals,
      saveState,
      addMessage,
      renderAll,
      pulseHud,
      getHudCenters,
      spawnFloatingText
    });
  }

  function purchaseDecoration(decorationId) {
    purchaseDecorationAction({
      state,
      decorationId,
      updateNetWorth,
      evaluateGoals,
      saveState,
      addMessage,
      renderAll
    });
  }

  function purchaseCosmetic(itemId) {
    purchaseCosmeticAction({
      state,
      itemId,
      saveState,
      addMessage,
      renderAll
    });
  }

  function selectCosmetic(itemId) {
    selectCosmeticAction({
      state,
      itemId,
      applyTheme,
      saveState,
      addMessage,
      renderAll
    });
  }

  function applyTheme(themeId) {
    applyThemeAction(themeId);
  }

  function mineGridTile(index) {
    return mineGridTileAction({
      state,
      index,
      farmSecondaryId,
      getActiveFarmMiningEnergyCost,
      consumeEnergy,
      registerDayAction,
      awardPlayerXp,
      xpRewards,
      addMessage,
      evaluateGoals,
      saveState,
      renderAll,
      getTileCenter,
      getGridActionFxTargets,
      spawnBurst,
      spawnRing,
      triggerFxClass,
      showXpGainFeedback
    });
  }

  function waterGridTile(index, deferRender = false) {
    return waterGridTileAction({
      state,
      index,
      getPlantGrowthState,
      consumeEnergy,
      registerDayAction,
      awardPlayerXp,
      xpRewards,
      addMessage,
      saveState,
      renderAll: deferRender ? () => {} : renderAll,
      getTileCenter,
      getGridActionFxTargets,
      spawnBurst,
      spawnRing,
      triggerFxClass,
      showXpGainFeedback
    });
  }

  function purchaseAndPlaceSelected(cellIndex, gardenPlant = false) {
    purchaseAndPlaceSelectedAction({
      state,
      gardenPlant,
      selectedShopItemId: selectedShopItemIdGetter(),
      cellIndex,
      setSelectedGridCellIndex: selectedGridCellIndexSetter,
      isShopItemUnlocked,
      addMessage,
      getFreePurchaseCount,
      consumeEnergy,
      registerDayAction,
      guidedPlantedFlag: guidedFlags.planted,
      consumeFreePurchases,
      awardPlayerXp,
      xpRewards,
      updateNetWorth,
      evaluateGoals,
      saveState,
      renderAll,
      getTileCenter,
      getGridActionFxTargets,
      spawnBurst,
      triggerFxClass,
      pulseHud,
      getHudCenters,
      spawnCoinTravel,
      showXpGainFeedback
    });
  }

  async function harvestPlant(cellIndex, sellButtonElement = null) {
    await harvestPlantAction({
      state,
      cellIndex,
      getPlantGrowthState,
      addMessage,
      registerDayAction,
      getGridRarity,
      assignGridRarity,
      getRarityMultiplier,
      getActiveFarmSellMultiplier,
      registerSaleEvent,
      registerItemSalePressure,
      guidedHarvestFlag: guidedFlags.harvest,
      getXpToNextLevel,
      awardPlayerXp,
      xpRewards,
      updateNetWorth,
      evaluateGoals,
      saveState,
      getSelectedGridCellIndex: selectedGridCellIndexGetter,
      setSelectedGridCellIndex: selectedGridCellIndexSetter,
      renderAll,
      getTileCenter,
      spawnBurst,
      spawnRing,
      spawnFloatingText,
      showXpGainFeedback,
      pulseHud,
      getHudCenters,
      spawnCoinsForSaleValue,
      playSellItemsToButton,
      sellButtonElement
    });
  }

  function produceForLevel(level) {
    return produceForLevelAction(state, level);
  }

  function addResourceToInventory(itemId, quantity) {
    addResourceToInventoryAction({
      state,
      itemId,
      quantity,
      addMessage
    });
  }

  function generateNewsEvents() {
    generateNewsEventsAction({
      generateNewsEventsForState,
      state,
      defaultNewsEvents,
      isShopItemUnlocked,
      saveToStorage
    });
  }

  return {
    buyItem,
    buyFixedPriceItem,
    sellItem,
    purchaseDecoration,
    purchaseCosmetic,
    selectCosmetic,
    applyTheme,
    mineGridTile,
    waterGridTile,
    purchaseAndPlaceSelected,
    harvestPlant,
    produceForLevel,
    addResourceToInventory,
    generateNewsEvents
  };
}
