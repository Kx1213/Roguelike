#!/bin/sh
# Exercise the configured binary and pack exporter without creating a game project in this checkout.
set -eu
engine="$(cd "$(dirname "$0")" && pwd)/godot"
work=$(mktemp -d "${TMPDIR:-/tmp}/second-move-engine.XXXXXX")
trap 'rm -rf "$work"' EXIT
cd "$work"
cat >project.godot <<'EOF'
config_version=5
[application]
config/name="Export probe"
run/main_scene="res://probe.tscn"
[rendering]
renderer/rendering_method="gl_compatibility"
EOF
cat >probe.tscn <<'EOF'
[gd_scene load_steps=2 format=3]
[ext_resource type="Script" path="res://probe.gd" id="1"]
[node name="Probe" type="Node"]
script = ExtResource("1")
EOF
cat >probe.gd <<'EOF'
extends Node
func _ready():
 print("PACK_LAUNCHED")
 get_tree().quit()
EOF
cat >export_presets.cfg <<'EOF'
[preset.0]
name="Verify"
platform="Linux"
runnable=true
export_filter="all_resources"
include_filter=""
exclude_filter=""
[preset.0.options]
binary_format/architecture="x86_64"
EOF
"$engine" --headless --version
"$engine" --headless --editor --import --log-file "$work/import.log" >/dev/null
"$engine" --headless --export-pack Verify "$work/probe.pck" --log-file "$work/export.log" >/dev/null
"$engine" --headless --main-pack "$work/probe.pck" --log-file "$work/run.log" >"$work/stdout"
grep -Fx PACK_LAUNCHED "$work/stdout"
