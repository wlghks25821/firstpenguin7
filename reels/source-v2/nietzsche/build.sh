for d in r4; do cat lib3/engine.js $d/own.js > $d/scene.js; echo 'window.ready=load();' >> $d/scene.js; (node $d/sweep.js || cat $d/o1) & done; wait
