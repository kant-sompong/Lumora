import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

Directory _repoRoot() {
  var directory = Directory.current.absolute;
  while (true) {
    if (File('${directory.path}/design/tokens/tokens.json').existsSync()) {
      return directory;
    }
    final parent = directory.parent;
    if (parent.path == directory.path) {
      throw StateError('Could not find design/tokens/tokens.json');
    }
    directory = parent;
  }
}

void main() {
  test('generated Dart tokens and lumora_tokens.dart agree', () {
    final root = _repoRoot();
    final generated = File(
      '${root.path}/design/tokens/generated/lumora_tokens.dart',
    ).readAsStringSync();
    final current = File(
      '${root.path}/lumora/mobile/lib/theme/lumora_tokens.dart',
    ).readAsStringSync();
    expect(current, generated);
  });
}
