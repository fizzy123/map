window.addEventListener('load', function() {
  // Setup the tapspace viewport and the default basis for content.
  const viewport = tapspace.createView('#tapspace').zoomable().focusable().responsive()
  const space = tapspace.createSpace()
  viewport.addChild(space)

  // Steal focus to viewport when panning.
  viewport.on('pinchstart', () => {
    viewport.focus({ focusVisible: false })
  })

  // Create three affine elements - one for each mode
  const template = (t) => '<p class="mylabel">' + t + '</p>'

  loadNodes(viewport)
  setupAuth(viewport)
})
