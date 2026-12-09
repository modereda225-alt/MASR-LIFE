extends CharacterBody3D

@export var move_speed: float = 5.2
@export var jump_velocity: float = 5.0
var gravity: float = 9.8
var touch_vector := Vector2.ZERO
var touch_start := Vector2.ZERO
var active_finger := -1

func _ready() -> void:
	motion_mode = CharacterBody3D.MOTION_MODE_GROUNDED

func _input(event: InputEvent) -> void:
	var viewport_size := get_viewport().get_visible_rect().size
	if event is InputEventScreenTouch:
		if event.pressed:
			if event.position.x < viewport_size.x * 0.48 and active_finger == -1:
				active_finger = event.index
				touch_start = event.position
				touch_vector = Vector2.ZERO
			elif event.position.x >= viewport_size.x * 0.55:
				if is_on_floor():
					velocity.y = jump_velocity
		elif event.index == active_finger:
			active_finger = -1
			touch_vector = Vector2.ZERO
	elif event is InputEventScreenDrag and event.index == active_finger:
		var drag_delta: Vector2 = (event.position - touch_start) / 85.0
		touch_vector = Vector2(clampf(drag_delta.x, -1.0, 1.0), clampf(drag_delta.y, -1.0, 1.0))

func _physics_process(delta: float) -> void:
	var input_vector := Vector2.ZERO
	input_vector.x = Input.get_action_strength("ui_right") - Input.get_action_strength("ui_left")
	input_vector.y = Input.get_action_strength("ui_down") - Input.get_action_strength("ui_up")
	if Input.is_key_pressed(KEY_D): input_vector.x += 1.0
	if Input.is_key_pressed(KEY_A): input_vector.x -= 1.0
	if Input.is_key_pressed(KEY_S): input_vector.y += 1.0
	if Input.is_key_pressed(KEY_W): input_vector.y -= 1.0
	if touch_vector.length() > 0.08:
		input_vector = touch_vector
	input_vector = input_vector.limit_length(1.0)
	var direction := Vector3(input_vector.x, 0, input_vector.y)
	if direction.length() > 0.01:
		velocity.x = direction.x * move_speed
		velocity.z = direction.z * move_speed
		rotation.y = lerp_angle(rotation.y, atan2(-direction.x, -direction.z), delta * 8.0)
	else:
		velocity.x = move_toward(velocity.x, 0, move_speed * 4.0 * delta)
		velocity.z = move_toward(velocity.z, 0, move_speed * 4.0 * delta)
	if not is_on_floor():
		velocity.y -= gravity * delta
	elif Input.is_key_pressed(KEY_SPACE):
		velocity.y = jump_velocity
	move_and_slide()
