extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player.gd")

func _ready() -> void:
	_build_environment()
	_build_city()
	_build_player()
	_build_hud()

func _material(color: Color, roughness: float = 0.9) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	return mat

func _box(parent: Node3D, name: String, pos: Vector3, size: Vector3, color: Color) -> MeshInstance3D:
	var mesh_instance := MeshInstance3D.new()
	mesh_instance.name = name
	var mesh := BoxMesh.new()
	mesh.size = size
	mesh_instance.mesh = mesh
	mesh_instance.position = pos
	mesh_instance.material_override = _material(color)
	parent.add_child(mesh_instance)
	var body := StaticBody3D.new()
	body.position = pos
	var shape_node := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	shape_node.shape = shape
	body.add_child(shape_node)
	parent.add_child(body)
	return mesh_instance

func _build_environment() -> void:
	var world_env := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.12, 0.25, 0.39)
	sky_mat.sky_horizon_color = Color(0.78, 0.69, 0.53)
	sky_mat.ground_bottom_color = Color(0.16, 0.14, 0.12)
	sky_mat.ground_horizon_color = Color(0.55, 0.45, 0.34)
	sky.sky_material = sky_mat
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.65, 0.67, 0.7)
	env.ambient_light_energy = 0.7
	world_env.environment = env
	add_child(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -32, 0)
	sun.light_energy = 1.25
	sun.shadow_enabled = true
	add_child(sun)

func _build_city() -> void:
	_box(self, "Desert_ground", Vector3(0, -0.35, 0), Vector3(100, 0.5, 100), Color(0.48, 0.39, 0.29))
	_box(self, "Main_asphalt", Vector3(0, -0.04, 0), Vector3(13, 0.12, 90), Color(0.105, 0.12, 0.13))
	# Sidewalks
	_box(self, "Left_sidewalk", Vector3(-8.2, 0.08, 0), Vector3(3.4, 0.35, 90), Color(0.62, 0.55, 0.43))
	_box(self, "Right_sidewalk", Vector3(8.2, 0.08, 0), Vector3(3.4, 0.35, 90), Color(0.62, 0.55, 0.43))
	# Lane markings
	for z in range(-42, 44, 8):
		_box(self, "Lane_dash", Vector3(0, 0.035, float(z)), Vector3(0.16, 0.025, 3.6), Color(0.9, 0.82, 0.62))
	# Egyptian urban blocks, varied heights and warm plaster colors
	var palettes := [Color(0.72,0.57,0.4), Color(0.78,0.69,0.53), Color(0.58,0.49,0.39), Color(0.68,0.62,0.5)]
	for side in [-1, 1]:
		for i in range(6):
			var z := -36.0 + float(i) * 14.0
			var x := float(side) * 13.5
			var h := 8.0 + float((i * 7) % 5) * 1.6
			var w := 8.0 + float(i % 2) * 2.0
			_box(self, "Cairo_building_%d_%d" % [side, i], Vector3(x, h * 0.5, z), Vector3(w, h, 11.0), palettes[i % palettes.size()])
			# Recessed-looking dark window panels on street-facing facade
			for floor in range(1, int(h / 2.5)):
				for col in range(2):
					var wx := x - float(side) * (w * 0.5 + 0.012)
					_box(self, "Window", Vector3(wx, 1.3 + float(floor) * 2.35, z - 2.5 + float(col) * 4.5), Vector3(0.06, 1.0, 1.25), Color(0.12,0.2,0.23))
			# Ground-floor shop sign
			_box(self, "Shop_sign", Vector3(x - float(side) * (w * 0.5 + 0.08), 1.9, z + 3.4), Vector3(0.12, 0.75, 3.5), Color(0.12,0.32,0.25))
	# Street lamps
	for z in range(-32, 40, 16):
		for side in [-1, 1]:
			var pole := _box(self, "Street_lamp", Vector3(float(side) * 9.4, 2.2, float(z)), Vector3(0.12, 4.4, 0.12), Color(0.16,0.17,0.17))
			_box(self, "Lamp_head", Vector3(float(side) * 9.4, 4.45, float(z)), Vector3(0.8,0.15,0.35), Color(0.95,0.78,0.45))
	# A recognizable Egyptian kiosk
	_box(self, "Kiosk_body", Vector3(-6.1, 1.1, 5.0), Vector3(2.2, 2.2, 2.3), Color(0.17,0.36,0.29))
	_box(self, "Kiosk_roof", Vector3(-6.1, 2.28, 5.0), Vector3(2.45,0.18,2.5), Color(0.78,0.24,0.14))
	_box(self, "Kiosk_counter", Vector3(-6.1, 0.85, 3.82), Vector3(1.8,0.65,0.12), Color(0.55,0.35,0.19))

func _build_player() -> void:
	var player := CharacterBody3D.new()
	player.name = "Player"
	player.position = Vector3(0, 1.1, 12)
	player.set_script(PLAYER_SCRIPT)
	var collision := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.42
	capsule.height = 1.8
	collision.shape = capsule
	player.add_child(collision)
	var visual := MeshInstance3D.new()
	var body_mesh := CapsuleMesh.new()
	body_mesh.radius = 0.42
	body_mesh.height = 1.8
	visual.mesh = body_mesh
	visual.position.y = 0.9
	visual.material_override = _material(Color(0.18,0.27,0.32))
	player.add_child(visual)
	var head := MeshInstance3D.new()
	var head_mesh := SphereMesh.new()
	head_mesh.radius = 0.28
	head_mesh.height = 0.56
	head.mesh = head_mesh
	head.position = Vector3(0, 1.95, 0)
	head.material_override = _material(Color(0.62,0.43,0.29))
	player.add_child(head)
	var camera := Camera3D.new()
	camera.position = Vector3(0, 4.6, 7.8)
	camera.rotation_degrees.x = -20
	camera.current = true
	camera.fov = 72
	player.add_child(camera)
	add_child(player)

func _build_hud() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var title := Label.new()
	title.text = "حكاية مصر  |  MASR LIFE"
	title.position = Vector2(24, 18)
	title.add_theme_font_size_override("font_size", 28)
	title.add_theme_color_override("font_color", Color(1.0,0.82,0.49))
	layer.add_child(title)
	var hint := Label.new()
	hint.text = "تحرك في شوارع القاهرة  •  اسحب يسار الشاشة للحركة واضغط يمينًا للقفز"
	hint.position = Vector2(24, 58)
	hint.add_theme_font_size_override("font_size", 17)
	hint.add_theme_color_override("font_color", Color(0.96,0.94,0.87))
	layer.add_child(hint)
