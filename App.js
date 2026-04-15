import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { Audio } from 'expo-av';
import * as SplashScreen from 'expo-splash-screen';

// Evita que el Splash se oculte solo
SplashScreen.preventAutoHideAsync();

const options = {
  PM: 25 * 60,
  DC: 5 * 60,
  DL: 10 * 60,
};

export default function App() {
  const [mode, setMode] = useState('PM');
  const [time, setTime] = useState(options.PM);
  const [isActive, setIsActive] = useState(false);

  // Efecto para el Splash Screen (2.5 segundos)
  useEffect(() => {
    async function prepare() {
      try {
        await new Promise(resolve => setTimeout(resolve, 2500));
      } catch (e) {
        console.warn(e);
      } finally {
        await SplashScreen.hideAsync();
      }
    }
    prepare();
  }, []);

  // Función unificada para sonidos
  async function playSfx(type) {
    try {
      let source;
      switch (type) {
        case 'reload':
          source = require('./assets/reload.mp3');
          break;
        case 'shot':
          source = require('./assets/shot.mp3');
          break;
        case 'alarm':
          source = require('./assets/alarm.mp3');
          break;
      }

      const { sound } = await Audio.Sound.createAsync(source);
      await sound.playAsync();
      
      // Limpieza automática
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log("Error de audio:", error);
    }
  }

  // Lógica del Timer
  useEffect(() => {
    let interval = null;

    if (isActive && time > 0) {
      interval = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if (time === 0) {
      setIsActive(false);
      playSfx('alarm'); // Sonido al terminar
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, time]);

  // Manejo de tabs (Sonido: RECARGA)
  const handleTabChange = (newMode) => {
    playSfx('reload'); 
    setIsActive(false);
    setMode(newMode);
    setTime(options[newMode]);
  };

  // Manejo del botón principal (Sonido: DISPARO)
  const toggleTimer = () => {
    playSfx('shot'); 
    setIsActive(!isActive);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: COLORS[mode] }]}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.title}>POMOSIGMA</Text>
      </View>

      <View style={styles.tabsContainer}>
        {Object.keys(options).map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => handleTabChange(opt)}
            style={[styles.tab, mode === opt && styles.activeTab]}
          >
            <Text style={[styles.tabText, mode === opt && styles.activeTabText]}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.timerWrapper}>
        <Text style={styles.timerText}>{formatTime(time)}</Text>
      </View>

      <TouchableOpacity 
        style={styles.mainButton} 
        onPress={toggleTimer}
      >
        <Text style={styles.buttonText}>
          {isActive ? 'PARAR' : 'INICIAR'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const COLORS = {
  PM: '#0A0A0B', 
  DC: '#16161D', 
  DL: '#000000', 
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 60,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: '#00FF94',
    letterSpacing: 10,
    textShadowColor: 'rgba(0, 255, 148, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  tab: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 15,
  },
  activeTab: {
    backgroundColor: '#00FF94',
  },
  tabText: {
    color: '#666',
    fontWeight: '800',
    fontSize: 16,
  },
  activeTabText: {
    color: '#000',
  },
  timerWrapper: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 2,
    borderColor: '#00FF94',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 255, 148, 0.03)',
  },
  timerText: {
    fontSize: 80,
    fontWeight: '100',
    color: '#FFF',
  },
  mainButton: {
    width: '85%',
    backgroundColor: '#FFF',
    paddingVertical: 25,
    borderRadius: 5, 
    alignItems: 'center',
    borderBottomWidth: 6,
    borderBottomColor: '#00FF94',
  },
  buttonText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 4,
  },
});